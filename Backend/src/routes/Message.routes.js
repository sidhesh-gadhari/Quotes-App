import { Router } from 'express';
import { getMessages, createMessage, getActiveChatUsers } from '../controllers/Message.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);

router.get('/users/active', getActiveChatUsers);
router.get('/:userId', getMessages);
router.post('/', createMessage);

export default router;
