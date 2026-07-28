import { Router } from 'express';
import { getQuotes, createQuote, updateQuote, deleteQuote, uploadMedia, toggleLikeQuote, toggleSaveQuote, incrementViews, incrementDownloads, incrementShares, getPublicQuoteById } from '../controllers/Quote.controller.js';
import { isAuth, isVerifiedUser } from '../middlewares/Auth.middleware.js';
import upload from '../middlewares/Upload.middleware.js';

const router = Router();

// Public routes (accessible without authentication)
router.get('/share/:id', getPublicQuoteById);
router.post('/:id/view', incrementViews);
router.post('/:id/download', incrementDownloads);
router.post('/:id/share', incrementShares);

router.use(isAuth); // Require authentication for all subsequent quote routes
router.use(isVerifiedUser); // Require email verification for all quote routes

router.get('/', getQuotes);
router.post('/', createQuote);
router.post('/upload', isAuth, upload.single('file'), uploadMedia);
router.put('/:id', updateQuote);
router.delete('/:id', deleteQuote);
router.put('/:id/like', toggleLikeQuote);
router.put('/:id/save', toggleSaveQuote);

export default router;