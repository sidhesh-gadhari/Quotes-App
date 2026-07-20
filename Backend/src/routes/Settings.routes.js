import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/Settings.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);

router.get('/', getSettings);
router.put('/', updateSettings);

export default router;