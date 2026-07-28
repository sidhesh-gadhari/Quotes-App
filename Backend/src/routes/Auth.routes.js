import { Router } from 'express';
import { 
    signup, 
    login, 
    googleLogin, 
    googleCallback, 
    getSession, 
    logout,
    updatePassword,
    searchUserByEmail,
    searchUsers,
    updateProfile,
    deleteAccount,
    verifyAccount,
    resendVerification,
    getUserById,
    toggleFollowUser,
    getMutualFriends
} from '../controllers/Auth.controller.js';
import { isAuth, isAuthOptional } from '../middlewares/Auth.middleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/search', searchUserByEmail);
router.get('/users/search', isAuth, searchUsers);
router.get('/friends/mutual', isAuth, getMutualFriends);
router.get('/users/:id', isAuth, getUserById);
router.put('/users/:id/follow', isAuth, toggleFollowUser);

// Federated identity channels
router.get('/google', googleLogin);
router.get('/google/callback', googleCallback);

router.get('/session', isAuthOptional, getSession);
router.post('/logout', isAuth, logout);
router.post('/update-password', isAuth, updatePassword);
router.put('/profile', isAuth, updateProfile);
router.delete('/delete-account', isAuth, deleteAccount);
router.post('/verify', isAuth, verifyAccount);
router.post('/resend-verification', isAuth, resendVerification);

export default router;