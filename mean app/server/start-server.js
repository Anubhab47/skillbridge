require('dotenv').config();
const http = require('http');
const app = require('./dist/app').default;
const connectDB = require('./dist/config/db').default;

connectDB();

const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});