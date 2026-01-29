import express from 'express';
import { getUserById, followUnfollowUser, getSuggestedUsers , updateUserProfile, deleteUser, getFollowers, getFollowing} from '../controllers/user.controller.js';
import { protectRoute } from '../middleware/protectRoute.js';

const router = express.Router();

router.get('/profile/:username', protectRoute, getUserById);
router.get("/suggested", protectRoute, getSuggestedUsers);
router.post('/follow/:id', protectRoute, followUnfollowUser);
router.post('/update', protectRoute, updateUserProfile);
router.delete('/delete', protectRoute, deleteUser);
router.get('/followers/:username', protectRoute, getFollowers);
router.get('/following/:username', protectRoute, getFollowing);


export default router;