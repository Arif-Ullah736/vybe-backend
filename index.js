const express = require("express");

const database = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { cloudinaryConnect } = require("./config/cloudinary");
const dotenv = require("dotenv");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const postRoutes = require("./routes/post.routes");
const loopRoutes = require("./routes/loop.routes");
const storyRoutes = require("./routes/story.routes");
const messageRoutes = require("./routes/message.routes");
const notificationRoutes = require("./routes/notification.routes");
const { app, server } = require("./socket");

dotenv.config();

const PORT = process.env.PORT || 3000;

// database connect
database.connect();

// middlewares
app.use(express.json());

app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// cloudinary connection
cloudinaryConnect();

// routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/post", postRoutes);
app.use("/api/v1/loop", loopRoutes);
app.use("/api/v1/story", storyRoutes);
app.use("/api/v1/message", messageRoutes);
app.use("/api/v1/notification", notificationRoutes);

app.get("/", (req, res) => {
  return res.json({
    success: true,
    message: "Your server is up and running....",
  });
});

server.listen(PORT, () => {
  console.log(`App is running at ${PORT}`);
});
