import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";
import { createPost, deletePost, likeUnlikePost, commentOnPost, getAllPosts, getLikedPosts, getFollowingPosts, getUserPosts } from "../controllers/post.controller.js";

const router = express.Router();

router.post("/create",protectRoute, createPost);
router.delete("/delete/:postId",protectRoute, deletePost);
router.post("/like/:postId",protectRoute, likeUnlikePost);
router.post("/comment/:postId",protectRoute, commentOnPost);
router.get("/all", protectRoute, getAllPosts);
router.get("/likes/:userId", protectRoute, getLikedPosts);
router.get("/following", protectRoute, getFollowingPosts);
router.get("/user/:userId", protectRoute, getUserPosts);


export default router;