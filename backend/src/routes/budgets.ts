import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { BudgetService } from '../services/BudgetService';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

export const router = Router();

const createBudgetSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  amount: z.number().min(0, 'Amount must be non-negative'),
  period: z.enum(['weekly', 'monthly', 'yearly']),
  startDate: z.string().min(1, 'Start date is required'),
});

const updateBudgetSchema = z.object({
  amount: z.number().min(0).optional(),
  period: z.enum(['weekly', 'monthly', 'yearly']).optional(),
  startDate: z.string().optional(),
  isActive: z.boolean().optional(),
});

router.use(authMiddleware);

router.get('/alerts', async (req: Request, res: Response) => {
  const alerts = await BudgetService.getBudgetAlerts(req.user!.id);
  res.json(alerts);
});

router.get('/', async (req: Request, res: Response) => {
  const budgets = await BudgetService.getBudgets(req.user!.id);
  res.json(budgets);
});

router.post('/', validate(createBudgetSchema), async (req: Request, res: Response) => {
  const budget = await BudgetService.createBudget(req.user!.id, req.body);
  res.status(201).json(budget);
});

router.put('/:id', validate(updateBudgetSchema), async (req: Request, res: Response) => {
  const budget = await BudgetService.updateBudget(req.params.id as string, req.user!.id, req.body);
  res.json(budget);
});

router.delete('/:id', async (req: Request, res: Response) => {
  const result = await BudgetService.deleteBudget(req.params.id as string, req.user!.id);
  res.json(result);
});
