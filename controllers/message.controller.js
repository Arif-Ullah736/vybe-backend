const Message = require("../models/message.model");
const Conversation = require("../models/conversation.model");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
const { io, userSocketMap } = require("../socket");

exports.sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const receiver = req.params.receiverId;

    const { message } = req.body;

    let image = req.file;
    if (image) {
      const uploadResult = await uploadImageToCloudinary(
        image.path,
        "messages",
      );
      image = uploadResult.secure_url || uploadResult.url;

      if (!image) {
        throw new Error("Cloudinary did not return an image URL");
      }
    }

    // Create message
    const newMessage = await Message.create({
      sender,
      receiver,
      message,
      image,
    });

    // Find existing conversation
    let conversation = await Conversation.findOne({
      participants: { $all: [sender, receiver] },
    });

    // Create conversation if it doesn't exist
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [sender, receiver],
        messages: [newMessage],
      });
    }

    // Add message to an existing conversation
    if (
      conversation.messages.some(
        (item) => item.toString() === newMessage._id.toString(),
      ) === false
    ) {
      conversation.messages.push(newMessage._id);
    }
    await conversation.save();

    const receiverSocketId = userSocketMap.get(receiver.toString());
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("Send Message Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.getAllMessages = async (req, res) => {
  try {
    const sender = req.user.id;
    const receiver = req.params.receiverId;

    const conversation = await Conversation.findOne({
      participants: { $all: [sender, receiver] },
    }).populate("messages");

    if (!conversation) {
      return res.status(200).json({
        success: true,
        messages: [],
      });
    }

    return res.status(200).json({
      success: true,
      messages: conversation.messages,
    });
  } catch (error) {
    console.error("Get Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.getChatUsers = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate("participants", "name userName profileImage email")
      .sort({ updatedAt: -1 });

    const users = conversations.map((conversation) =>
      conversation.participants.find(
        (participant) => participant._id.toString() !== userId,
      ),
    );

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get Chat Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
