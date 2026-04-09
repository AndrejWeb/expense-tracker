import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { TransactionService } from '../services/TransactionService';
import { ReportService } from '../services/ReportService';
import { authMiddleware } from '../middleware/auth';
import { validate } from '../middleware/validation';

export const router = Router();

const createTransactionSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  type: z.enum(['income', 'expense']),
  amount: z.number().min(0.01, 'Amount must be at least 0.01'),
  description: z.string().optional().default(''),
  date: z.string().min(1, 'Date is required'),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isRecurring: z.boolean().optional(),
  recurringInterval: z.enum(['weekly', 'monthly', 'yearly']).optional(),
});

const updateTransactionSchema = z.object({
  categoryId: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
  amount: z.number().min(0.01).optional(),
  description: z.string().optional(),
  date: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isRecurring: z.boolean().optional(),
  recurringInterval: z.enum(['weekly', 'monthly', 'yearly']).optional(),
});

router.use(authMiddleware);

router.get('/export/csv', async (req: Request, res: Response) => {
  const csv = await ReportService.exportCSV(req.user!.id, req.query);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
  res.send(csv);
});

router.get('/', async (req: Request, res: Response) => {
  const result = await TransactionService.getTransactions(req.user!.id, req.query as any);
  res.json(result);
});

router.post('/', validate(createTransactionSchema), async (req: Request, res: Response) => {
  const transaction = await TransactionService.createTransaction(req.user!.id, req.body);
  res.status(201).json(transaction);
});

router.get('/:id', async (req: Request, res: Response) => {
  const transaction = await TransactionService.getTransaction(req.params.id as string, req.user!.id);
  res.json(transaction);
});

router.put('/:id', validate(updateTransactionSchema), async (req: Request, res: Response) => {
  const transaction = await TransactionService.updateTransaction(req.params.id as string, req.user!.id, req.body);
  res.json(transaction);
});

router.delete('/:id', async (req: Request, res: Response) => {
  const result = await TransactionService.deleteTransaction(req.params.id as string, req.user!.id);
  res.json(result);
});
