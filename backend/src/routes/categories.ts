import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { CategoryService } from '../services/CategoryService';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

export const router = Router();

const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['income', 'expense']),
  icon: z.string().optional(),
  color: z.string().optional(),
});

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
});

router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  const type = req.query.type as string | undefined;
  const categories = await CategoryService.getCategories(req.user!.id, type);
  res.json(categories);
});

router.post('/', validate(createCategorySchema), async (req: Request, res: Response) => {
  const category = await CategoryService.createCategory(req.user!.id, req.body);
  res.status(201).json(category);
});

router.put('/:id', validate(updateCategorySchema), async (req: Request, res: Response) => {
  const category = await CategoryService.updateCategory(req.params.id as string, req.user!.id, req.body);
  res.json(category);
});

router.delete('/:id', async (req: Request, res: Response) => {
  const result = await CategoryService.deleteCategory(req.params.id as string, req.user!.id);
  res.json(result);
});
