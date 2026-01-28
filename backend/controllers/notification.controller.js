import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";

export const getNotifications = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!req.user || !req.user._id) {
            return res.status(401).json({ error: "Not authorized" });
        }

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const notifications = await Notification.find({ to: req.user._id })
        .populate({ 
            path: 'from', 
            select: 'username profileImg' 
        });

        await Notification.updateMany({ to: req.user._id }, { read: true });
        
        res.status(200).json({ notifications });

    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Get notifications error:", error);
    }
};

export const deleteNotifications = async (req, res) => {
    try {
        const userId = req.user._id.toString();

        await Notification.deleteMany({ to: userId });
        
        res.status(200).json({ message: "Notifications deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Server error" });
        console.error("Delete notifications error:", error);
    }
};