import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import {v2 as cloudinary} from 'cloudinary';

export const createPost = async (req, res) => {
    try {
        console.log("Received data:", req.body); // Debug log

        const { text } = req.body;

        let {img} = req.body;
        const userId = req.user._id.toString();

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        if(!text && !img){
            return res.status(400).json({ error: "Post cannot be empty" });
        }

        if (img) {
            const uploadedResponse = await cloudinary.uploader.upload(img);
            img = uploadedResponse.secure_url;
        }

        const newPost = new Post({
            user: userId,
            text,
            img 
        });

        await newPost.save();

        res.status(201).json({ message: "Post created successfully", post: newPost });
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Create post error:", error);
    }
}

export const deletePost = async (req, res) => {
    try {
        console.log("Delete post request for ID:", req.params); // Debug log
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "Unauthorized action" });
        }

        if (post.img) {
            const publicId = post.img.split('/').pop().split('.')[0]; // Extract public ID from URL
            await cloudinary.uploader.destroy(publicId);
        }

        await Post.findByIdAndDelete(req.params.postId);
        
        res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
        console.log("Delete post error:", error);
        res.status(500).json({ error: "Server error" });
    }
}

export const commentOnPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }
        
        const { text } = req.body;
        if (!text) {
            return res.status(400).json({ error: "Comment cannot be empty" });
        }

        const userId = req.user._id.toString();

        const comment = {
            user: userId,
            text
        }

        post.comments.push(comment);
        await post.save()

        res.status(201).json({ message: "Comment added successfully", comment });
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Comment on post error:", error);
    }
};

export const likeUnlikePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }

        const userId = req.user._id.toString();
        const isLiked = post.likes.includes(userId);
        if (isLiked) {
            post.likes.pull(userId);
            await post.save();
            await User.findByIdAndUpdate(userId, { $pull: { likedPosts: post._id } });
            // res.status(200).json({ message: "Post unliked successfully" });

            const updatedLikes = post.likes.filter((id) => id.toString() !== userId.toString());
            res.status(200).json(updatedLikes);
        } else {
            post.likes.push(userId);
            await post.save();
            await User.findByIdAndUpdate(userId, { $push: { likedPosts: post._id } });
            // res.status(200).json({ message: "Post liked successfully" });

            const updatedLikes = post.likes;
            res.status(200).json(updatedLikes);

            const newNotification = new Notification({
                type: "like",
                from: userId,
                to: post.user,
            });
            await newNotification.save();
        }
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Like/unlike post error:", error);
    }
};

export const getAllPosts = async (req,res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 }).populate({
            path: 'user',
            select: '-password'
        }).populate({
            path: 'comments.user',
            select: '-password'
        });

        if (posts.length === 0) {
            return res.status(200).json([]);
        }

        res.status(200).json({ posts });
        
    } catch (error) {
        console.error("Get all posts error:", error);
        res.status(500).json({ error: "Server error" });
    }
}

export const getLikedPosts = async (req, res) => {
    const userId = req.params.userId;

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        };

        const likedPosts = await Post.find({ _id: { $in: user.likedPosts } }).populate({
            path: 'user',
            select: '-password'
        }).populate({
            path: 'comments.user',
            select: '-password'
        });

        res.status(200).json({ likedPosts });
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Get liked posts error:", error);
    }
}

export const getFollowingPosts = async (req, res) => {
    const userId = req.user._id.toString();

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        };

        const followingPosts = await Post.find({ user: { $in: user.following } })
        .sort({ createdAt: -1 })
        .populate({
            path: 'user',
            select: '-password'
        }).populate({
            path: 'comments.user',
            select: '-password'
        });

        res.status(200).json({ followingPosts });
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Get following posts error:", error);
    }
}

export const getUserPosts = async (req, res) => {
    const userId = req.params.userId;

    try {
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        };

        const userPosts = await Post.find({ user: userId })
        .sort({ createdAt: -1 })
        .populate({
            path: 'user',
            select: '-password'
        }).populate({
            path: 'comments.user',
            select: '-password'
        });

        res.status(200).json({ userPosts });
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Get user posts error:", error);
    }

}