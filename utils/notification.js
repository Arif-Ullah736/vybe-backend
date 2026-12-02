const Notification = require("../models/notification.model");
const { io, userSocketMap } = require("../socket");

exports.createNotification = async ({
  recipient,
  sender,
  type,
  post,
  loop,
}) => {
  const recipientId = recipient?._id || recipient;
  const senderId = sender?._id || sender;

  if (!recipientId || !senderId) {
    throw new Error("Notification recipient and sender are required");
  }

  if (recipientId.toString() === senderId.toString()) {
    return null;
  }

  const notification = await Notification.create({
    recipient: recipientId,
    sender: senderId,
    type,
    ...(post && { post }),
    ...(loop && { loop }),
  });

  await notification.populate([
    { path: "sender", select: "name userName profileImage" },
    { path: "post", select: "caption media mediaType" },
    { path: "loop", select: "caption media" },
  ]);

  const recipientSocketId = userSocketMap.get(recipientId.toString());
  if (recipientSocketId) {
    io.to(recipientSocketId).emit("newNotification", notification.toObject());
  }

  return notification;
};
