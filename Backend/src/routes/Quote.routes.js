import { Router } from 'express';
import { getQuotes, createQuote, updateQuote, deleteQuote, uploadMedia } from '../controllers/Quote.controller.js';
import { isAuth, isVerifiedUser } from '../middlewares/Auth.middleware.js';
import upload from '../middlewares/Upload.middleware.js';

const router = Router();

router.use(isAuth); // Require authentication for all quote routes
router.use(isVerifiedUser); // Require email verification for all quote routes

router.get('/', getQuotes);
router.post('/', createQuote);
router.post('/upload', isAuth, upload.single('file'), uploadMedia);
router.put('/:id', updateQuote);
router.delete('/:id', deleteQuote);

export default router;