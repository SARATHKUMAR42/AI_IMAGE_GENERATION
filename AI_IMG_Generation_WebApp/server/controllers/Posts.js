import Post from "../models/Posts.js";
import * as dotenv from "dotenv";
import { createError } from "../error.js";
import { v2 as cloudinary } from "cloudinary";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Get all posts
export const getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({});
    return res.status(200).json({ success: true, data: posts });
  } catch (error) {
    return next(
      createError(
        error.status,
        error?.response?.data?.error.message || error.message
      )
    );
  }
};

// Create new post
export const createPost = async (req, res, next) => {
  try {
    const { name, prompt, photo } = req.body;

    // Ensure base64 string has proper prefix
    const formattedPhoto = photo.startsWith("data:image")
      ? photo
      : `data:image/png;base64,${photo}`;

    const photoUrl = await cloudinary.uploader.upload(formattedPhoto, {
      folder: "ai_generated",
    });

    const newPost = await Post.create({
      name,
      prompt,
      photo: photoUrl.secure_url,
    });

    return res.status(200).json({ success: true, data: newPost });
  } catch (error) {
    console.log(error);
    return next(
      createError(error.status || 500, error?.message || "Something went wrong")
    );
  }
};
