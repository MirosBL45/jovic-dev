import mongoose from "mongoose";

// keeps the behavior of Mongoose 6 (the default is false since Mongoose 7): fields that are not in the schema are removed from query filters
mongoose.set("strictQuery", true);

// One connection per server instance: on serverless and in dev reloads the module runs again,
// but globalThis stays, so every request reuses the connection that is already open.
const cached = globalThis.mongooseConnection ?? { promise: null };
globalThis.mongooseConnection = cached;

async function connectToDB() {
  try {
    cached.promise ??= mongoose.connect(process.env.MONGO_URL);
    await cached.promise;
  } catch (error) {
    // the next call tries again instead of reusing the failed attempt
    cached.promise = null;
    throw new Error("Connection failed!");
  }
}

export default connectToDB;
