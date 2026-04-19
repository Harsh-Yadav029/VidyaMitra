const mongoose = require("mongoose");

const TEST_DB_NAME = "vidyamitra_test";

const withDatabaseName = (uri, dbName) => {
  const queryIndex = uri.indexOf("?");
  const base = queryIndex === -1 ? uri : uri.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : uri.slice(queryIndex);
  const slashIndex = base.indexOf("/", base.indexOf("://") + 3);

  if (slashIndex === -1) {
    return `${base}/${dbName}${query}`;
  }

  return `${base.slice(0, slashIndex)}/${dbName}${query}`;
};

const getTestMongoUri = () => {
  if (process.env.MONGO_TEST_URI) return process.env.MONGO_TEST_URI;
  if (process.env.MONGO_CONN) return withDatabaseName(process.env.MONGO_CONN, TEST_DB_NAME);

  const baseUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/vidyamitra";
  return withDatabaseName(baseUri, TEST_DB_NAME);
};

const connectTestDB = async () => {
  if (mongoose.connection.readyState === 1) return;

  await mongoose.connect(getTestMongoUri(), {
    serverSelectionTimeoutMS: 10000,
  });
};

const closeTestDB = async () => {
  if (mongoose.connection.readyState === 0) return;

  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
};

module.exports = {
  connectTestDB,
  closeTestDB,
  getTestMongoUri,
};
