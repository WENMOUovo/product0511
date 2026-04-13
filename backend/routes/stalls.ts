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
  createReview,
  likeReview,
  replyToReview,
  pinReview,
  getUserPreferences,
  upsertUserPreferences,
} from '../repositories/stalls';
import { insertReviewSchema, insertUserPreferenceSchema, updateUserPreferenceSchema } from '../db/schema';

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
    const review = await createReview({ ...validated, stallId: id, userId: user.id as string });
    res.json({ success: true, data: review });
  } catch (err: any) {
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

export default router;
