const mongoose = require("mongoose");
const Notification = require("../models/notification.model");

const getUserId = (req) => req.user._id || req.user.id;

const populateNotification = (query) =>
  query
    .populate("sender", "name userName profileImage")
    .populate("post", "caption media mediaType")
    .populate("loop", "caption media");

exports.getNotifications = async (req, res) => {
  try {
    const recipient = getUserId(req);
    const [notifications, unreadCount] = await Promise.all([
      populateNotification(
        Notification.find({ recipient })
          .sort({ createdAt: -1 })
          .limit(50),
      ).lean(),
      Notification.countDocuments({ recipient, isRead: false }),
    ]);

    return res.status(200).json({
      success: true,
      data: notifications,
      unreadCount,
    });
  } catch (error) {
    console.error("Get notifications error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while fetching notifications",
    });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const notification = await populateNotification(
      Notification.findOneAndUpdate(
        { _id: notificationId, recipient: getUserId(req) },
        { $set: { isRead: true } },
        { new: true, runValidators: true },
      ),
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error("Mark notification read error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating the notification",
    });
  }
};

exports.markAllNotificationsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { recipient: getUserId(req), isRead: false },
      { $set: { isRead: true } },
    );

    return res.status(200).json({
      success: true,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating notifications",
    });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const result = await Notification.deleteOne({
      _id: notificationId,
      recipient: getUserId(req),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification deleted",
    });
  } catch (error) {
    console.error("Delete notification error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the notification",
    });
  }
};
