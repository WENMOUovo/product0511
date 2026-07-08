import { Router, Request, Response, NextFunction } from 'express';
import { UserRepository } from '../repositories/users';
import { signupUserSchema } from '../db/schema';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { JWT_CONFIG, AUTH_ERRORS } from '../config/constants';
import { AppError } from '../middleware/errorHandler';
import { authenticateLocal, authenticateJWT } from '../middleware/auth';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const userRepo = new UserRepository();

const signupHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const validatedData = signupUserSchema.parse(req.body);

    const existingUser = await userRepo.findByEmail(validatedData.email);
    if (existingUser) {
      throw new AppError(AUTH_ERRORS.EMAIL_ALREADY_EXISTS, 400);
    }

    const user = await userRepo.create({
      email: validatedData.email,
      password: validatedData.password,
      name: validatedData.name,
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      data: {
        message: 'Signup successful',
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

const loginHandler = (req: Request, res: Response) => {
  const user = (req as AuthRequest).user!;
  const token = generateToken(user);

  res.json({
    success: true,
    data: {
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    },
  });
};

const getCurrentUser = (req: Request, res: Response) => {
  const user = (req as AuthRequest).user!;
  res.json({
    success: true,
    data: {
      user: sanitizeUser(user),
    },
  });
};

const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const { name, email } = req.body;

    if (!name && !email) {
      throw new AppError('至少需要提供姓名或邮箱', 400);
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) {
      const existingUser = await userRepo.findByEmail(email);
      if (existingUser && existingUser.id !== user.id) {
        throw new AppError('该邮箱已被使用', 400);
      }
      updateData.email = email;
    }

    const updatedUser = await userRepo.update(user.id, updateData);
    if (!updatedUser) {
      throw new AppError('用户不存在', 404);
    }

    const newToken = generateToken(updatedUser);

    res.json({
      success: true,
      data: {
        message: '资料更新成功',
        token: newToken,
        user: sanitizeUser(updatedUser),
      },
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as AuthRequest).user!;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      throw new AppError('请填写所有密码字段', 400);
    }

    if (newPassword !== confirmPassword) {
      throw new AppError('新密码两次输入不一致', 400);
    }

    if (newPassword.length < 6) {
      throw new AppError('密码长度至少6位', 400);
    }

    const existingUser = await userRepo.findById(user.id);
    if (!existingUser) {
      throw new AppError('用户不存在', 404);
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, existingUser.password);
    if (!isPasswordValid) {
      throw new AppError('当前密码不正确', 400);
    }

    await userRepo.update(user.id, { password: newPassword });

    res.json({
      success: true,
      data: {
        message: '密码修改成功，请重新登录',
      },
    });
  } catch (error) {
    next(error);
  }
};

const generateToken = (user: any) => {
  const jwtSecret = JWT_CONFIG.SECRET || JWT_CONFIG.FALLBACK_SECRET;
  return jwt.sign({ userId: user.id, email: user.email }, jwtSecret, {
    expiresIn: JWT_CONFIG.EXPIRES_IN,
  });
};

const sanitizeUser = (user: any) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
});

router.post('/signup', signupHandler);
router.post('/login', authenticateLocal, loginHandler);
router.get('/me', authenticateJWT, getCurrentUser);
router.put('/me', authenticateJWT, updateProfile);
router.put('/me/password', authenticateJWT, changePassword);

export default router;
