const mongoose = require('mongoose');

// Keeps the connection logic in one place so server.js stays readable
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    // No point running the server without a database, so we exit
    process.exit(1);
  }
};

module.exports = connectDB;
