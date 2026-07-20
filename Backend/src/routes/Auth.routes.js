import { Router } from 'express';
import { 
    signup, 
    login, 
    googleLogin, 
    googleCallback, 
    getSession, 
    logout 
} from '../controllers/Auth.controller.js';
import { isAuth } from '../middlewares/Auth.middleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);

// Federated identity channels
router.get('/google', googleLogin);
router.get('/google/callback', googleCallback);

router.get('/session', isAuth, getSession);
router.post('/logout', isAuth, logout);

export default router;