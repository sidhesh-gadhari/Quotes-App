import { Router } from 'express';
import { getDashboardStats } from '../controllers/Dashboard.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);

router.get('/', getDashboardStats);

export default router;