import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { AuthService } from '../services/AuthService';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

export const router = Router();

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  currency: z.string().min(1).optional(),
});

router.post('/register', validate(registerSchema), async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  const result = await AuthService.register(name, email, password);
  res.status(201).json(result);
});

router.post('/login', validate(loginSchema), async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await AuthService.login(email, password);
  res.json(result);
});

router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  const user = await AuthService.getProfile(req.user!.id);
  res.json(user);
});

router.put('/profile', authMiddleware, validate(updateProfileSchema), async (req: Request, res: Response) => {
  const user = await AuthService.updateProfile(req.user!.id, req.body);
  res.json(user);
});
