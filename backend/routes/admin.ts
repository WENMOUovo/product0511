import { Router, Request, Response, NextFunction } from 'express';
import { authenticateJWT, requireAdmin, AuthRequest } from '../middleware/auth';
import { UserRepository } from '../repositories/users';
import {
  getAllStalls,
  getStallById,
  createStall,
  updateStall,
  getAllCanteens,
  getAllStallPhotos,
  approveStallPhoto,
  deleteStallPhoto,
  updateStallPhoto,
} from '../repositories/stalls';
import { insertStallSchema, updateStallSchema } from '../db/schema';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const userRepo = new UserRepository();

// Helper to sanitize user (remove password)
const sanitizeUser = (user: any) => {
  const { password, ...rest } = user;
  return rest;
};

// ==================== User Management ====================

// Get all users (admin only)
router.get('/users', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await userRepo.findAll();
    res.json({
      success: true,
      data: users.map(sanitizeUser),
    });
  } catch (error) {
    next(error);
  }
});

// Get user by ID (admin only)
router.get('/users/:id', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userRepo.findById(req.params.id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    res.json({
      success: true,
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// Update user (admin only)
router.put('/users/:id', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userRepo.update(req.params.id, req.body);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    res.json({
      success: true,
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// Delete user (admin only)
router.delete('/users/:id', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userRepo.delete(req.params.id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// ==================== Stall Management ====================

// Get all stalls (admin only)
router.get('/stalls', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stalls = await getAllStalls();
    res.json({
      success: true,
      data: stalls,
    });
  } catch (error) {
    next(error);
  }
});

// Get stall by ID (admin only)
router.get('/stalls/:id', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stall = await getStallById(req.params.id);
    if (!stall) {
      throw new AppError('Stall not found', 404);
    }
    res.json({
      success: true,
      data: stall,
    });
  } catch (error) {
    next(error);
  }
});

// Create stall (admin only)
router.post('/stalls', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = insertStallSchema.parse(req.body);
    const stall = await createStall(validatedData);
    res.status(201).json({
      success: true,
      data: stall,
    });
  } catch (error) {
    next(error);
  }
});

// Update stall (admin only)
router.put('/stalls/:id', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateStallSchema.parse(req.body);
    const stall = await updateStall(req.params.id, validatedData);
    if (!stall) {
      throw new AppError('Stall not found', 404);
    }
    res.json({
      success: true,
      data: stall,
    });
  } catch (error) {
    next(error);
  }
});

// Get all canteens (admin only)
router.get('/canteens', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const canteens = await getAllCanteens();
    res.json({
      success: true,
      data: canteens,
    });
  } catch (error) {
    next(error);
  }
});

// ==================== Stall Photo Management ====================

// Get all photos for a stall (admin only, includes unapproved)
router.get('/stalls/:stallId/photos', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const photos = await getAllStallPhotos(req.params.stallId);
    res.json({
      success: true,
      data: photos,
    });
  } catch (error) {
    next(error);
  }
});

// Approve a stall photo (admin only)
router.put('/stalls/photos/:photoId/approve', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const photo = await approveStallPhoto(req.params.photoId);
    if (!photo) {
      throw new AppError('Photo not found', 404);
    }
    res.json({
      success: true,
      data: photo,
    });
  } catch (error) {
    next(error);
  }
});

// Delete a stall photo (admin only)
router.delete('/stalls/photos/:photoId', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const success = await deleteStallPhoto(req.params.photoId);
    if (!success) {
      throw new AppError('Photo not found', 404);
    }
    res.json({
      success: true,
      message: 'Photo deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Update a stall photo (admin only)
router.put('/stalls/photos/:photoId', authenticateJWT, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { caption, photoType, sortOrder } = req.body;
    const photo = await updateStallPhoto(req.params.photoId, { caption, photoType, sortOrder });
    if (!photo) {
      throw new AppError('Photo not found', 404);
    }
    res.json({
      success: true,
      data: photo,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
