import express from 'express';
import authRoutes from './routes/auth.routes.js';
import dotenv from 'dotenv';
import connectMongoDB from './db/connectMongoDB.js';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/user.routes.js';
import { v2 as cloudinary } from 'cloudinary';
import postRoutes from './routes/post.routes.js';
import notificationRoutes from './routes/notification.routes.js';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: '5mb'}));  //to parse JSON request bodies
app.use(express.urlencoded({ extended: true })); //to handle form data

app.use(cookieParser()); //to parse cookies

app.use("/api/auth", authRoutes);  
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/notifications", notificationRoutes) //to serve static files from uploads folder

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectMongoDB();
});