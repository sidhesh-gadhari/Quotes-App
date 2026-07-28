import { Router } from 'express';
import { getMessages, createMessage } from '../controllers/Message.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);

router.get('/:userId', getMessages);
router.post('/', createMessage);

export default router;
