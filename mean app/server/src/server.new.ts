import dotenv from "dotenv";
import http from "http";
import connectDB from "./config/db";
import app from "./app.new";

dotenv.config();

// Connect to MongoDB
connectDB();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});