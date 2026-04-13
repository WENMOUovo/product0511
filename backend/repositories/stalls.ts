import { db } from '../db';
import {
  stalls, stallPhotos, signatureDishes, reviews, canteens, userPreferences,
  InsertStall, InsertStallPhoto, InsertReview, InsertUserPreference,
  insertStallSchema, updateStallSchema, insertReviewSchema, insertStallPhotoSchema,
  insertUserPreferenceSchema, updateUserPreferenceSchema,
} from '../db/schema';
import { eq, desc, asc, and, lte, sql, ilike, or } from 'drizzle-orm';
import { z } from 'zod';

// ============================================
// Canteen Repository
// ============================================
export async function getAllCanteens() {
  return db.select().from(canteens).orderBy(asc(canteens.name));
}

// ============================================
// Stall Repository
// ============================================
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
  const result = await db.insert(stalls).values(data as InsertStall).returning();
  return result[0];
}

export async function updateStall(id: string, data: z.infer<typeof updateStallSchema>) {
  const result = await db.update(stalls).set({ ...data as Partial<InsertStall>, updatedAt: new Date() }).where(eq(stalls.id, id)).returning();
  return result[0];
}

// ============================================
// Stall Photos Repository
// ============================================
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
  const result = await db.insert(stallPhotos).values(data as InsertStallPhoto).returning();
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

// ============================================
// Signature Dishes Repository
// ============================================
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

// ============================================
// Reviews Repository
// ============================================
export async function getStallReviews(stallId: string, sortBy: string = 'latest') {
  const result = await db.select({
    review: reviews,
    userName: sql<string>`(SELECT name FROM "Users" WHERE id = ${reviews.userId})`,
  }).from(reviews).where(eq(reviews.stallId, stallId));

  if (sortBy === 'likes') {
    return result.sort((a, b) => b.review.likes - a.review.likes);
  } else if (sortBy === 'rating') {
    return result.sort((a, b) => b.review.rating - a.review.rating);
  }
  return result.sort((a, b) => new Date(b.review.createdAt).getTime() - new Date(a.review.createdAt).getTime());
}

export async function getUserReviews(userId: string) {
  return db.select({
    review: reviews,
    stallName: sql<string>`(SELECT name FROM "Stalls" WHERE id = ${reviews.stallId})`,
  }).from(reviews).where(eq(reviews.userId, userId)).orderBy(desc(reviews.createdAt));
}

export async function createReview(data: z.infer<typeof insertReviewSchema> & { stallId: string; userId: string }) {
  const result = await db.insert(reviews).values(data as InsertReview).returning();
  // Update stall avg rating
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

async function updateStallRating(stallId: string) {
  const result = await db.select({
    avgRating: sql<number>`AVG(rating)`,
    count: sql<number>`COUNT(*)`,
  }).from(reviews).where(eq(reviews.stallId, stallId));

  if (result[0]) {
    await db.update(stalls).set({
      avgRating: String(Math.round(Number(result[0].avgRating) * 10) / 10),
      reviewCount: Number(result[0].count),
    }).where(eq(stalls.id, stallId));
  }
}

// ============================================
// User Preferences Repository
// ============================================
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
    const result = await db.insert(userPreferences)
      .values({ userId, ...data } as InsertUserPreference)
      .returning();
    return result[0];
  }
}

