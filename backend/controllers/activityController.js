
const Activity = require("../models/Activity");

exports.getActivities = async (req, res, next) => {
    try {
        const activities = await Activity.find()
            .populate("user", "name email role")
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            success: true,
            count: activities.length,
            data: activities
        });
    } catch (error) {
        next(error);
    }
};
