import { db, currentDbType, generateUUID, sqliteDb } from '../db';
import {
  stalls, stallPhotos, signatureDishes, reviews, canteens, userPreferences, userFavorites,
  InsertStall, InsertStallPhoto, InsertReview, InsertUserPreference, InsertUserFavorite,
  insertStallSchema, updateStallSchema, insertReviewSchema, insertStallPhotoSchema,
  insertUserPreferenceSchema, updateUserPreferenceSchema,
} from '../db/schema';
import { eq, desc, asc, and, lte, sql, ilike, or } from 'drizzle-orm';
import { z } from 'zod';

export async function getAllCanteens() {
  return db.select().from(canteens).orderBy(asc(canteens.name));
}

export async function getAllStalls(filters?: {
  canteenId?: string;
  cuisine?: string;
  spiceLevel?: string;
  maxPrice?: number;
  isStaffWindow?: boolean;
  search?: string;
  sortBy?: string;
}) {
  const query = db.select().from(stalls);
  const conditions = [];

  if (filters?.canteenId) conditions.push(eq(stalls.canteenId, filters.canteenId));
  if (filters?.cuisine) conditions.push(eq(stalls.cuisine, filters.cuisine));
  if (filters?.spiceLevel) conditions.push(eq(stalls.spiceLevel, filters.spiceLevel));
  if (filters?.maxPrice) conditions.push(lte(stalls.priceMax, String(filters.maxPrice)));
  if (filters?.isStaffWindow !== undefined) conditions.push(eq(stalls.isStaffWindow, filters.isStaffWindow));
  if (filters?.search) {
    conditions.push(
      or(
        ilike(stalls.name, `%${filters.search}%`),
        ilike(stalls.cuisine, `%${filters.search}%`),
        ilike(stalls.description, `%${filters.search}%`)
      )
    );
  }

  const result = conditions.length > 0
    ? await db.select().from(stalls).where(and(...conditions))
    : await db.select().from(stalls);

  if (filters?.sortBy === 'rating') {
    return result.sort((a, b) => Number(b.avgRating) - Number(a.avgRating));
  } else if (filters?.sortBy === 'distance') {
    return result.sort((a, b) => (a.distanceMeters || 0) - (b.distanceMeters || 0));
  } else if (filters?.sortBy === 'price') {
    return result.sort((a, b) => Number(a.priceMin) - Number(b.priceMin));
  }

  return result.sort((a, b) => (a.distanceMeters || 0) - (b.distanceMeters || 0));
}

export async function getStallById(id: string) {
  const result = await db.select().from(stalls).where(eq(stalls.id, id)).limit(1);
  return result[0] || null;
}

export async function createStall(data: z.infer<typeof insertStallSchema>) {
  const insertData: any = { ...data };
  if (currentDbType === 'sqlite') {
    insertData.id = generateUUID();
  }
  const result = await db.insert(stalls).values(insertData as InsertStall).returning();
  return result[0];
}

export async function updateStall(id: string, data: z.infer<typeof updateStallSchema>) {
  const result = await db.update(stalls).set({ ...data as Partial<InsertStall>, updatedAt: new Date() }).where(eq(stalls.id, id)).returning();
  return result[0];
}

export async function getStallPhotos(stallId: string) {
  return db.select().from(stallPhotos)
    .where(and(eq(stallPhotos.stallId, stallId), eq(stallPhotos.isApproved, true)))
    .orderBy(asc(stallPhotos.sortOrder));
}

export async function getAllStallPhotos(stallId: string) {
  return db.select().from(stallPhotos)
    .where(eq(stallPhotos.stallId, stallId))
    .orderBy(asc(stallPhotos.sortOrder));
}

export async function addStallPhoto(data: z.infer<typeof insertStallPhotoSchema>) {
  const insertData: any = { ...data };
  if (currentDbType === 'sqlite') {
    insertData.id = generateUUID();
  }
  const result = await db.insert(stallPhotos).values(insertData as InsertStallPhoto).returning();
  return result[0];
}

export async function approveStallPhoto(id: string) {
  const result = await db.update(stallPhotos).set({ isApproved: true }).where(eq(stallPhotos.id, id)).returning();
  return result[0];
}

export async function deleteStallPhoto(id: string) {
  const result = await db.delete(stallPhotos).where(eq(stallPhotos.id, id)).returning();
  return result.length > 0;
}

export async function updateStallPhoto(id: string, data: { caption?: string; photoType?: string; sortOrder?: number }) {
  const result = await db.update(stallPhotos).set(data).where(eq(stallPhotos.id, id)).returning();
  return result[0];
}

export async function getSignatureDishes(stallId: string) {
  return db.select().from(signatureDishes)
    .where(eq(signatureDishes.stallId, stallId))
    .orderBy(desc(signatureDishes.recommendCount));
}

export async function incrementDishRecommend(dishId: string) {
  const result = await db.update(signatureDishes)
    .set({ recommendCount: sql`${signatureDishes.recommendCount} + 1` })
    .where(eq(signatureDishes.id, dishId))
    .returning();
  return result[0];
}

export async function getStallReviews(stallId: string, sortBy: string = 'latest') {
  if (currentDbType === 'sqlite' && sqliteDb) {
    const rows = sqliteDb.prepare(`
      SELECT r.*, u.name as user_name
      FROM "Reviews" r
      LEFT JOIN "Users" u ON r.user_id = u.id
      WHERE r.stall_id = ?
    `).all(stallId);

    let processed = (rows as any[]).map(row => ({
      userName: row.user_name,
      review: {
        id: row.id,
        stallId: row.stall_id,
        userId: row.user_id,
        rating: row.rating,
        content: row.content,
        tags: row.tags ? JSON.parse(row.tags) : null,
        photos: row.photos ? JSON.parse(row.photos) : null,
        likes: row.likes,
        isPinned: Boolean(row.is_pinned),
        ownerReply: row.owner_reply,
        ownerReplyAt: row.owner_reply_at,
        createdAt: row.created_at || new Date().toISOString(),
        updatedAt: row.updated_at || new Date().toISOString(),
      },
    }));

    if (sortBy === 'likes') {
      return processed.sort((a, b) => b.review.likes - a.review.likes);
    } else if (sortBy === 'rating') {
      return processed.sort((a, b) => b.review.rating - a.review.rating);
    }
    return processed.sort((a, b) => new Date(b.review.createdAt).getTime() - new Date(a.review.createdAt).getTime());
  }

  const result = await db.select({
    review: reviews,
    userName: sql<string>`(SELECT name FROM "Users" WHERE id = ${reviews.userId})`,
  }).from(reviews).where(eq(reviews.stallId, stallId));

  const processed = result.map(item => {
    const review = item.review as any;
    return {
      ...item,
      review: {
        ...review,
        tags: review.tags ? JSON.parse(review.tags) : null,
        photos: review.photos ? JSON.parse(review.photos) : null,
        isPinned: Boolean(review.isPinned),
        createdAt: review.createdAt || new Date().toISOString(),
        updatedAt: review.updatedAt || new Date().toISOString(),
      },
    };
  });

  if (sortBy === 'likes') {
    return processed.sort((a, b) => b.review.likes - a.review.likes);
  } else if (sortBy === 'rating') {
    return processed.sort((a, b) => b.review.rating - a.review.rating);
  }
  return processed.sort((a, b) => new Date(b.review.createdAt).getTime() - new Date(a.review.createdAt).getTime());
}

export async function getUserReviews(userId: string) {
  if (currentDbType === 'sqlite' && sqliteDb) {
    const rows = sqliteDb.prepare(`
      SELECT r.*, s.name as stall_name
      FROM "Reviews" r
      LEFT JOIN "Stalls" s ON r.stall_id = s.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `).all(userId);

    return (rows as any[]).map(row => ({
      stallName: row.stall_name,
      review: {
        id: row.id,
        stallId: row.stall_id,
        userId: row.user_id,
        rating: row.rating,
        content: row.content,
        tags: row.tags ? JSON.parse(row.tags) : null,
        photos: row.photos ? JSON.parse(row.photos) : null,
        likes: row.likes,
        isPinned: Boolean(row.is_pinned),
        ownerReply: row.owner_reply,
        ownerReplyAt: row.owner_reply_at,
        createdAt: row.created_at || new Date().toISOString(),
        updatedAt: row.updated_at || new Date().toISOString(),
      },
    }));
  }

  const result = await db.select({
    reviewId: reviews.id,
    stallId: reviews.stallId,
    userId: reviews.userId,
    rating: reviews.rating,
    content: reviews.content,
    tags: reviews.tags,
    photos: reviews.photos,
    likes: reviews.likes,
    isPinned: reviews.isPinned,
    ownerReply: reviews.ownerReply,
    ownerReplyAt: reviews.ownerReplyAt,
    createdAt: reviews.createdAt,
    updatedAt: reviews.updatedAt,
    stallName: stalls.name,
  }).from(reviews)
    .leftJoin(stalls, eq(reviews.stallId, stalls.id))
    .where(eq(reviews.userId, userId))
    .orderBy(desc(reviews.createdAt));

  return result.map(item => ({
    stallName: item.stallName,
    review: {
      id: item.reviewId,
      stallId: item.stallId,
      userId: item.userId,
      rating: item.rating,
      content: item.content,
      tags: item.tags ? JSON.parse(item.tags) : null,
      photos: item.photos ? JSON.parse(item.photos) : null,
      likes: item.likes,
      isPinned: Boolean(item.isPinned),
      ownerReply: item.ownerReply,
      ownerReplyAt: item.ownerReplyAt,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString(),
    },
  }));
}

export async function createReview(data: z.infer<typeof insertReviewSchema> & { stallId: string; userId: string }) {
  const id = generateUUID();
  const tagsJson = data.tags ? JSON.stringify(data.tags) : null;
  const photosJson = data.photos ? JSON.stringify(data.photos) : null;
  const createdAt = new Date().toISOString();
  
  if (currentDbType === 'sqlite' && sqliteDb) {
    sqliteDb.run(
      `INSERT INTO "Reviews" ("id", "stall_id", "user_id", "rating", "content", "tags", "photos", "likes", "is_pinned", "created_at", "updated_at") 
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
      [id, data.stallId, data.userId, data.rating, data.content || null, tagsJson, photosJson, createdAt, createdAt]
    );
    
    const inserted = await db.select().from(reviews).where(eq(reviews.id, id));
    await updateStallRating(data.stallId);
    return inserted[0];
  }
  
  const result = await db.insert(reviews).values({
    id,
    stallId: data.stallId,
    userId: data.userId,
    rating: data.rating,
    content: data.content,
    tags: tagsJson,
    photos: photosJson,
  } as InsertReview).returning();
  await updateStallRating(data.stallId);
  return result[0];
}

export async function likeReview(reviewId: string) {
  const result = await db.update(reviews)
    .set({ likes: sql`${reviews.likes} + 1` })
    .where(eq(reviews.id, reviewId))
    .returning();
  return result[0];
}

export async function replyToReview(reviewId: string, reply: string) {
  const result = await db.update(reviews)
    .set({ ownerReply: reply, ownerReplyAt: new Date() })
    .where(eq(reviews.id, reviewId))
    .returning();
  return result[0];
}

export async function pinReview(reviewId: string, isPinned: boolean) {
  const result = await db.update(reviews)
    .set({ isPinned })
    .where(eq(reviews.id, reviewId))
    .returning();
  return result[0];
}

export async function updateStallRating(stallId: string) {
  const result = await db.select({
    avgRating: sql`AVG(rating)`,
    count: sql`COUNT(*)`,
  }).from(reviews).where(eq(reviews.stallId, stallId));

  if (result[0]) {
    const avgRating = Number(result[0].avgRating);
    const count = Number(result[0].count);
    await db.update(stalls).set({
      avgRating: isNaN(avgRating) ? '0' : String(Math.round(avgRating * 10) / 10),
      reviewCount: isNaN(count) ? 0 : count,
    }).where(eq(stalls.id, stallId));
  }
}

export async function getUserPreferences(userId: string) {
  const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  return result[0] || null;
}

export async function upsertUserPreferences(userId: string, data: z.infer<typeof updateUserPreferenceSchema>) {
  const existing = await getUserPreferences(userId);
  if (existing) {
    const result = await db.update(userPreferences)
      .set({ ...data as Partial<InsertUserPreference>, updatedAt: new Date() })
      .where(eq(userPreferences.userId, userId))
      .returning();
    return result[0];
  } else {
    const insertData: any = { userId, ...data };
    if (currentDbType === 'sqlite') {
      insertData.id = generateUUID();
    }
    const result = await db.insert(userPreferences)
      .values(insertData as InsertUserPreference)
      .returning();
    return result[0];
  }
}

export async function getUserFavorites(userId: string) {
  const result = await db.select({
    stall: stalls,
    favoriteId: userFavorites.id,
    favoritedAt: userFavorites.createdAt,
  }).from(userFavorites)
    .innerJoin(stalls, eq(userFavorites.stallId, stalls.id))
    .where(eq(userFavorites.userId, userId))
    .orderBy(desc(userFavorites.createdAt));
  return result;
}

export async function addFavorite(userId: string, stallId: string) {
  const existing = await db.select().from(userFavorites)
    .where(and(eq(userFavorites.userId, userId), eq(userFavorites.stallId, stallId)))
    .limit(1);
  
  if (existing.length > 0) {
    return existing[0];
  }
  
  const insertData: any = { userId, stallId };
  if (currentDbType === 'sqlite') {
    insertData.id = generateUUID();
  }
  const result = await db.insert(userFavorites)
    .values(insertData as InsertUserFavorite)
    .returning();
  return result[0];
}

export async function removeFavorite(userId: string, stallId: string) {
  const result = await db.delete(userFavorites)
    .where(and(eq(userFavorites.userId, userId), eq(userFavorites.stallId, stallId)))
    .returning();
  return result.length > 0;
}

export async function isFavorite(userId: string, stallId: string) {
  const result = await db.select().from(userFavorites)
    .where(and(eq(userFavorites.userId, userId), eq(userFavorites.stallId, stallId)))
    .limit(1);
  return result.length > 0;
}

export async function getUserFavoriteStallIds(userId: string) {
  const result = await db.select({ stallId: userFavorites.stallId }).from(userFavorites)
    .where(eq(userFavorites.userId, userId));
  return result.map(r => r.stallId);
}
