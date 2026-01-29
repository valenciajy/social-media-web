import express from 'express';
import { getUserById, followUnfollowUser, getSuggestedUsers , updateUserProfile, deleteUser} from '../controllers/user.controller.js';
import { protectRoute } from '../middleware/protectRoute.js';

const router = express.Router();

router.get('/profile/:username', protectRoute, getUserById);
router.get("/suggested", protectRoute, getSuggestedUsers);
router.post('/follow/:id', protectRoute, followUnfollowUser);
router.post('/update', protectRoute, updateUserProfile);
router.delete('/delete', protectRoute, deleteUser);

export default router;