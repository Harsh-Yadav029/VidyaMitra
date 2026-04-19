// ============================================================
//  VidyaMitra — config/db.js
//  MongoDB connection using Mongoose
// ============================================================

const mongoose = require("mongoose");
const logger = require("./logger");

const DEFAULT_DB_NAME = "vidyamitra";

const withDatabaseName = (uri, dbName) => {
  const queryIndex = uri.indexOf("?");
  const base = queryIndex === -1 ? uri : uri.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : uri.slice(queryIndex);
  const slashIndex = base.indexOf("/", base.indexOf("://") + 3);

  if (slashIndex === -1) {
    return `${base}/${dbName}${query}`;
  }

  const existingPath = base.slice(slashIndex + 1);
  if (existingPath) return uri;

  return `${base.slice(0, slashIndex)}/${dbName}${query}`;
};

const getMongoUri = () => {
  const candidates = [
    ["MONGO_CONN", process.env.MONGO_CONN],
    ["MONGO_URI", process.env.MONGO_URI],
  ];

  for (const [name, value] of candidates) {
    if (!value) continue;

    if (value.startsWith("mongodb://") || value.startsWith("mongodb+srv://")) {
      return { name, value: withDatabaseName(value, DEFAULT_DB_NAME) };
    }

    logger.warn(`${name} is set but is not a valid MongoDB connection string.`);
  }

  return { name: "default", value: "mongodb://127.0.0.1:27017/vidyamitra" };
};

const connectDB = async () => {
  const { name, value: mongoUri } = getMongoUri();

  try {
    logger.info(`Connecting to MongoDB using ${name}.`);

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected. Attempting to reconnect...");
    });

    mongoose.connection.on("reconnected", () => {
      logger.info("MongoDB reconnected.");
    });

  } catch (error) {
    logger.error(`❌ MongoDB connection failed: ${error.message}`);
    logger.error("Make sure MongoDB is running: mongod --dbpath /data/db");
    process.exit(1);
  }
};

module.exports = connectDB;
