import { Router } from 'express';
import { getMessages, createMessage, getActiveChatUsers, deleteMessage } from '../controllers/Message.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth);

router.get('/users/active', getActiveChatUsers);
router.get('/:userId', getMessages);
router.post('/', createMessage);
router.delete('/:messageId', deleteMessage);

export default router;
