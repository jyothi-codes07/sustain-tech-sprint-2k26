import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in backend/.env');
  }

  // Workaround for Node.js on Windows returning ['127.0.0.1'] for c-ares DNS,
  // which causes mongodb+srv:// SRV lookups to fail with ECONNREFUSED.
  if (env.MONGODB_URI.startsWith('mongodb+srv://')) {
    const servers = dns.getServers();
    if (servers.length === 1 && servers[0] === '127.0.0.1') {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI);
  console.log(`MongoDB connected (db: ${mongoose.connection.name})`);
  return mongoose.connection;
}
