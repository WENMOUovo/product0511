import { Router } from 'express';
import { authenticateJWT } from '../middleware/auth';
import {
  getAllCanteens,
  getAllStalls,
  getStallById,
  getStallPhotos,
  getAllStallPhotos,
  addStallPhoto,
  approveStallPhoto,
  deleteStallPhoto,
  getSignatureDishes,
  incrementDishRecommend,
  getStallReviews,
  getUserReviews,
  likeReview,
  replyToReview,
  pinReview,
  getUserPreferences,
  upsertUserPreferences,
  getUserFavorites,
  getUserFavoriteStallIds,
  addFavorite,
  removeFavorite,
  updateStallRating,
} from '../repositories/stalls';
import { insertReviewSchema, insertUserPreferenceSchema, updateUserPreferenceSchema } from '../db/schema';
import { db, sqliteDb, currentDbType, generateUUID } from '../db';
import { eq, sql } from 'drizzle-orm';
import { reviews } from '../db/schema';

const router = Router();

// ============================================
// Canteens
// ============================================
router.get('/canteens', async (req, res) => {
  try {
    const data = await getAllCanteens();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch canteens' });
  }
});

// ============================================
// Stalls
// ============================================
router.get('/', async (req, res) => {
  try {
    const { canteenId, cuisine, spiceLevel, maxPrice, isStaffWindow, search, sortBy } = req.query;
    const data = await getAllStalls({
      canteenId: canteenId as string,
      cuisine: cuisine as string,
      spiceLevel: spiceLevel as string,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      isStaffWindow: isStaffWindow === 'true' ? true : isStaffWindow === 'false' ? false : undefined,
      search: search as string,
      sortBy: sortBy as string,
    });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch stalls' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id as string;
    const stall = await getStallById(id);
    if (!stall) return res.status(404).json({ success: false, message: 'Stall not found' });
    res.json({ success: true, data: stall });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch stall' });
  }
});

// ============================================
// Photos
// ============================================
router.get('/:id/photos', async (req, res) => {
  try {
    const id = req.params.id as string;
    const photos = await getStallPhotos(id);
    res.json({ success: true, data: photos });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch photos' });
  }
});

router.get('/:id/photos/all', authenticateJWT, async (req, res) => {
  try {
    const id = req.params.id as string;
    const photos = await getAllStallPhotos(id);
    res.json({ success: true, data: photos });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch photos' });
  }
});

router.post('/:id/photos', authenticateJWT, async (req, res) => {
  try {
    const id = req.params.id as string;
    const user = (req as any).user;
    const photoData = {
      url: req.body.url as string,
      caption: req.body.caption as string | undefined,
      photoType: (req.body.photoType || 'general') as 'storefront' | 'dining_area' | 'signature_dish' | 'general',
      sortOrder: Number(req.body.sortOrder) || 0,
    };
    const photo = await addStallPhoto({
      ...photoData,
      stallId: id,
      uploadedBy: user.id,
      isApproved: user.role === 'owner' || user.role === 'admin',
    } as any);
    res.json({ success: true, data: photo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add photo' });
  }
});

router.patch('/photos/:photoId/approve', authenticateJWT, async (req, res) => {
  try {
    const photoId = req.params.photoId as string;
    const photo = await approveStallPhoto(photoId);
    res.json({ success: true, data: photo });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to approve photo' });
  }
});

router.delete('/photos/:photoId', authenticateJWT, async (req, res) => {
  try {
    const photoId = req.params.photoId as string;
    await deleteStallPhoto(photoId);
    res.json({ success: true, data: null });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete photo' });
  }
});

// ============================================
// Signature Dishes
// ============================================
router.get('/:id/dishes', async (req, res) => {
  try {
    const id = req.params.id as string;
    const dishes = await getSignatureDishes(id);
    res.json({ success: true, data: dishes });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch dishes' });
  }
});

router.post('/dishes/:dishId/recommend', authenticateJWT, async (req, res) => {
  try {
    const dishId = req.params.dishId as string;
    const dish = await incrementDishRecommend(dishId);
    res.json({ success: true, data: dish });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to recommend dish' });
  }
});

// ============================================
// Reviews
// ============================================
router.get('/:id/reviews', async (req, res) => {
  try {
    const id = req.params.id as string;
    const sortBy = (req.query.sortBy as string) || 'latest';
    const reviews = await getStallReviews(id, sortBy);
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch reviews' });
  }
});

router.post('/:id/reviews', authenticateJWT, async (req, res) => {
  try {
    const id = req.params.id as string;
    const user = (req as any).user;
    const validated = insertReviewSchema.parse(req.body);
    
    const reviewId = generateUUID();
    const tagsJson = validated.tags ? JSON.stringify(validated.tags) : null;
    const photosJson = validated.photos ? JSON.stringify(validated.photos) : null;
    const createdAt = new Date().toISOString();
    
    if (currentDbType === 'sqlite' && sqliteDb) {
      sqliteDb.prepare(
        `INSERT INTO "Reviews" ("id", "stall_id", "user_id", "rating", "content", "tags", "photos", "likes", "is_pinned", "created_at", "updated_at") 
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`
      ).run(reviewId, id, user.id, validated.rating, validated.content || null, tagsJson, photosJson, createdAt, createdAt);
      
      const inserted = await db.select().from(reviews).where(eq(reviews.id, reviewId));
      await updateStallRating(id);
      res.json({ success: true, data: inserted[0] });
    } else {
      const result = await db.insert(reviews).values({
        id: reviewId,
        stallId: id,
        userId: user.id as string,
        rating: validated.rating,
        content: validated.content,
        tags: tagsJson,
        photos: photosJson,
      }).returning();
      await updateStallRating(id);
      res.json({ success: true, data: result[0] });
    }
  } catch (err: any) {
    console.error('Error creating review:', err.message, err.stack);
    if (err.name === 'ZodError') {
      return res.status(400).json({ success: false, message: err.errors[0]?.message || 'Validation error' });
    }
    res.status(500).json({ success: false, message: 'Failed to create review' });
  }
});

router.post('/reviews/:reviewId/like', authenticateJWT, async (req, res) => {
  try {
    const reviewId = req.params.reviewId as string;
    const review = await likeReview(reviewId);
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to like review' });
  }
});

router.post('/reviews/:reviewId/reply', authenticateJWT, async (req, res) => {
  try {
    const reviewId = req.params.reviewId as string;
    const { reply } = req.body;
    const review = await replyToReview(reviewId, reply);
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to reply to review' });
  }
});

router.patch('/reviews/:reviewId/pin', authenticateJWT, async (req, res) => {
  try {
    const reviewId = req.params.reviewId as string;
    const { isPinned } = req.body;
    const review = await pinReview(reviewId, isPinned);
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to pin review' });
  }
});

// ============================================
// User Reviews
// ============================================
router.get('/user/my-reviews', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const reviews = await getUserReviews(user.id);
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch user reviews' });
  }
});

// ============================================
// User Preferences
// ============================================
router.get('/user/preferences', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const prefs = await getUserPreferences(user.id);
    res.json({ success: true, data: prefs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch preferences' });
  }
});

router.put('/user/preferences', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const validated = updateUserPreferenceSchema.parse(req.body);
    const prefs = await upsertUserPreferences(user.id, validated);
    res.json({ success: true, data: prefs });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ success: false, message: err.errors[0]?.message || 'Validation error' });
    }
    res.status(500).json({ success: false, message: 'Failed to save preferences' });
  }
});

// ============================================
// User Favorites
// ============================================
router.get('/user/favorites', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const favorites = await getUserFavorites(user.id);
    res.json({ success: true, data: favorites });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch favorites' });
  }
});

router.get('/user/favorites/ids', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const favoriteIds = await getUserFavoriteStallIds(user.id);
    res.json({ success: true, data: favoriteIds });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch favorite IDs' });
  }
});

router.post('/user/favorites/:stallId', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const stallId = req.params.stallId as string;
    const favorite = await addFavorite(user.id, stallId);
    res.json({ success: true, data: favorite });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add favorite' });
  }
});

router.delete('/user/favorites/:stallId', authenticateJWT, async (req, res) => {
  try {
    const user = (req as any).user;
    const stallId = req.params.stallId as string;
    const success = await removeFavorite(user.id, stallId);
    res.json({ success, data: null });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to remove favorite' });
  }
});

export default router;
