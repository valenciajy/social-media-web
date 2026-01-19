import express from 'express';
import authRoutes from './routes/auth.routes.js';
import dotenv from 'dotenv';
import connectMongoDB from './db/connectMongoDB.js';
import cookieParser from 'cookie-parser';

const app = express();
const PORT = process.env.PORT || 5000;
dotenv.config();

app.use(express.json());  //to parse JSON request bodies
app.use(express.urlencoded({ extended: true })); //to handle form data

app.use(cookieParser()); //to parse cookies

app.use("/api/auth", authRoutes);  

console.log('MONGO_URI:', process.env.MONGO_URI);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectMongoDB();
});