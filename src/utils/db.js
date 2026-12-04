import mongoose from "mongoose";

// the default of Mongoose 6, set explicitly so it does not warn about the change in Mongoose 7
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
