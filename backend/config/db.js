const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error("\nPossible fixes:");
    console.error("1. Go to MongoDB Atlas -> Network Access -> Add IP 0.0.0.0/0");
    console.error("2. Resume your cluster if it's paused (free tier auto-pauses)");
    console.error("3. Check MONGO_URI in backend/.env is correct");
    throw error;
  }
};

module.exports = connectDB;
