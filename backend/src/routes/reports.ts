import { Router, Request, Response } from 'express';
import { ReportService } from '../services/ReportService';
import { authMiddleware } from '../middleware/auth';

export const router = Router();

router.use(authMiddleware);

router.get('/dashboard', async (req: Request, res: Response) => {
  const data = await ReportService.getDashboard(req.user!.id);
  res.json(data);
});

router.get('/monthly', async (req: Request, res: Response) => {
  const year = parseInt(req.query.year as string, 10);
  const month = parseInt(req.query.month as string, 10);
  if (isNaN(year) || isNaN(month) || month < 1 || month > 12 || year < 2000 || year > 2100) {
    res.status(400).json({ error: 'Valid year (2000-2100) and month (1-12) are required' });
    return;
  }
  const data = await ReportService.getMonthlyReport(req.user!.id, year, month);
  res.json(data);
});

router.get('/yearly', async (req: Request, res: Response) => {
  const year = parseInt(req.query.year as string, 10);
  if (isNaN(year) || year < 2000 || year > 2100) {
    res.status(400).json({ error: 'Valid year (2000-2100) is required' });
    return;
  }
  const data = await ReportService.getYearlyReport(req.user!.id, year);
  res.json(data);
});

router.get('/category/:id', async (req: Request, res: Response) => {
  const { dateFrom, dateTo } = req.query;
  const data = await ReportService.getCategoryReport(
    req.user!.id,
    req.params.id as string,
    dateFrom as string | undefined,
    dateTo as string | undefined
  );
  res.json(data);
});
