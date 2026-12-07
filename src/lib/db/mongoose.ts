import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __true1newsMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global.__true1newsMongoose ?? {
  conn: null,
  promise: null,
};

if (!global.__true1newsMongoose) {
  global.__true1newsMongoose = cached;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export async function connectDB(): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const dbName = process.env.MONGODB_DB_NAME?.trim() || "true1news";
    cached.promise = mongoose
      .connect(uri, {
        dbName,
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => {
        cached.conn = m;
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  return cached.promise;
}

export async function safeConnectDB(): Promise<{
  connected: boolean;
  error?: string;
}> {
  try {
    if (!isDatabaseConfigured()) {
      return { connected: false, error: "MONGODB_URI is not configured" };
    }
    const conn = await connectDB();
    return { connected: Boolean(conn) };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database connection failed";
    console.error("[TRUE1NEWS DB Error]:", message);
    return { connected: false, error: message };
  }
}
