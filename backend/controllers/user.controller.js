import User from '../models/user.model.js';
import Notification from '../models/notification.model.js';
import bcrypt from 'bcrypt';
import {v2 as cloudinary} from 'cloudinary';
import Post from '../models/post.model.js';

export const getUserById = async (req, res) => {
    try {
        const {username} = req.params;
        const user = await User.findOne({ username }).select('-password');

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json(user);

    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Get user profile error:", error);
    }
};

export const followUnfollowUser = async (req, res) => {
    try {
        const {id} = req.params; //id of the user to follow/unfollow
        const userToModify = await User.findById(id);
        const currentUser = await User.findById(req.user._id);

        if ( id.toString() === req.user._id.toString() ) { 
            return res.status(400).json({ error: "You cannot follow/unfollow yourself" });
        }

        if (!userToModify || !currentUser) {
            return res.status(404).json({ error: "User not found" });
        }

        const isFollowing = currentUser.following.includes(id);

        if (isFollowing) {
            await User.findByIdAndUpdate(id, { $pull: { followers: req.user._id } });
            await User.findByIdAndUpdate(req.user._id, { $pull: { following: id } });
            
            res.status(200).json({ message: "User unfollowed successfully" });
        } else {
            await User.findByIdAndUpdate(id, { $push: { followers: req.user._id } });
            await User.findByIdAndUpdate(req.user._id, { $push: { following: id } });
            res.status(200).json({ message: "User followed successfully" });

            const newNotification = new Notification({
                type: "follow",
                from: req.user._id,
                to: id,
                createdAt: new Date()
            });

            await newNotification.save();
        }
        
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Follow/unfollow user error:", error);
    }
};

export const getSuggestedUsers = async (req, res) => {
    try {
        const userId = req.user._id;

        const userFollowed = await User.findById(userId).select('following');
        
        const users = await User.aggregate([
            { 
                $match: { 
                    _id: 
                    { $ne: userId} } 
            },
            { $sample: { size: 10 } }
        ])

        const filteredUsers = users.filter(user => !userFollowed.following.includes(user._id));

        const suggestedUsers = filteredUsers.slice(0, 4);

        suggestedUsers.forEach(user => {user.password = null});

        res.status(200).json(suggestedUsers);
        
    } catch (error) {
        
    }
};

export const updateUserProfile = async (req, res) => {
    try {
        console.log("Update profile request body:", req.body);
        const { fullName, email, username, currentPassword, newPassword, bio, link } = req.body;
        let {profileImg, coverImg} = (req.body);

        let user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        if ((!newPassword && currentPassword) || (newPassword && !currentPassword)) {
            return res.status(400).json({ error: "To change password, please provide a new password" });
        }

        if (newPassword && currentPassword) {
            const isMatch = await bcrypt.compare(currentPassword, user.password || "");
            if (!isMatch) {
                return res.status(400).json({ error: "Current password is incorrect" });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({ error: "New password must be at least 6 characters long" });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedNewPassword = await bcrypt.hash(newPassword, salt);
            user.password = hashedNewPassword;
        }

        if(profileImg) {
            if(user.profileImg) {
                const publicId = user.profileImg.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(publicId);
            }
            const uploadRes = await cloudinary.uploader.upload(profileImg);
            profileImg = uploadRes.secure_url;
        }

        if(coverImg) {
            if(user.coverImg) {
                const publicId = user.coverImg.split('/').pop().split('.')[0];
                await cloudinary.uploader.destroy(publicId);
            }
            const uploadRes = await cloudinary.uploader.upload(coverImg);
            coverImg = uploadRes.secure_url;
        }

        user.fullName = fullName || user.fullName;
        user.email = email || user.email;
        user.username = username || user.username;
        user.bio = bio || user.bio;
        user.link = link || user.link;
        user.profileImg = profileImg || user.profileImg;
        user.coverImg = coverImg || user.coverImg;

        user = await user.save();

        user.password = null;

        return res.status(200).json( user );

    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Update user profile error:", error);
    }
};

export const deleteUser = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        await User.updateMany(
            {followers: userId},
            {$pull: {followers: userId}}
        );

        await User.updateMany(
            {following: userId},
            {$pull: {following: userId}}
        );

        if (user.profileImg) {
			const publicId = getPublicIdFromUrl(user.profileImg);
			await cloudinary.uploader.destroy(publicId);
		}

		if (user.coverImg) {
			const publicId = getPublicIdFromUrl(user.coverImg);
			await cloudinary.uploader.destroy(publicId);
		}

        const posts = await Post.find({ user: userId });

        for (const post of posts) {
            if (post.img) {
                const publicId = post.img.split("/").pop().split(".")[0];
                await cloudinary.uploader.destroy(publicId);
            }
        }

        await Post.deleteMany({ user: userId });

        await Post.updateMany(
            { "comments.user": userId },
            { $pull: { comments: { user: userId } } }
        );

        await Post.updateMany(
            { likes: userId },
            { $pull: { likes: userId } }
        );

        await Notification.deleteMany({
            $or: [{ from: userId }, { to: userId }]
        });

		await User.findByIdAndDelete(userId);

		// 🍪 Clear auth cookie (adjust name if needed)
		res.clearCookie("jwt");

		return res.status(200).json({ message: "User deleted successfully" });

    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Delete user error:", error);
    }
    
}

export const getFollowers = async (req, res) => {
    try {
        const {username} = req.params; 

        const user = await User.findOne({ username }).select('-password');

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const followers = await User.find({ _id: { $in: user.followers } }).select('-password');

        res.status(200).json(followers);
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Get followers error:", error);
    }
}

// Get following users
export const getFollowing = async (req, res) => {
  try {
    const { username } = req.params;

    // Find the user by username
    const user = await User.findOne({ username }).select('-password');

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Find users that this user is following
    const following = await User.find({ _id: { $in: user.following } }).select('-password');

    res.status(200).json(following);
  } catch (error) {
    console.error("Get following error:", error);
    res.status(500).json({ error: "Server error" });
  }
};
