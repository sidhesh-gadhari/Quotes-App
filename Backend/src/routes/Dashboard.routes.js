import { Router } from 'express';
import { getDashboardStats } from '../controllers/Dashboard.controller.js';
import { isAuth, isVerifiedUser } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);
router.use(isVerifiedUser);

router.get('/', getDashboardStats);

export default router;