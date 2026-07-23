import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/Settings.controller.js';
import { isAuth, isVerifiedUser } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);
router.use(isVerifiedUser);

router.get('/', getSettings);
router.put('/', updateSettings);

export default router;