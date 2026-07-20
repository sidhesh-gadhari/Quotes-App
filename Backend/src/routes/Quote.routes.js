import { Router } from 'express';
import { getQuotes, createQuote, updateQuote, deleteQuote } from '../controllers/Quote.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.use(isAuth); // Require authentication for all quote routes

router.get('/', getQuotes);
router.post('/', createQuote);
router.put('/:id', updateQuote);
router.delete('/:id', deleteQuote);

export default router;