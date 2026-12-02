const express = require("express");
const notificationController = require("../controllers/notification.controller");
const { auth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(auth);

router.get("/", notificationController.getNotifications);
router.patch("/read-all", notificationController.markAllNotificationsRead);
router.patch(
  "/:notificationId/read",
  notificationController.markNotificationRead,
);
router.delete("/:notificationId", notificationController.deleteNotification);

module.exports = router;
