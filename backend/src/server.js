const mongoose = require('mongoose');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 5000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/taskboard';

// Hide any username:password in the URL before logging it.
function safeUrl(url) {
  return url.replace(/\/\/[^@/]*@/, '//***:***@');
}

async function main() {
  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`taskboard-api ${process.env.APP_VERSION || 'dev'} listening on port ${PORT}`);
  });

  console.log(`Connecting to MongoDB at ${safeUrl(MONGO_URL)} ...`);
  try {
    await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

  async function shutdown(signal) {
    console.log(`Received ${signal}, shutting down`);
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  }
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main();
