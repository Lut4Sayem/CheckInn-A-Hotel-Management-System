/**
 * @fileoverview Vercel serverless entry: the whole Express API runs as one function.
 * vercel.json rewrites /api/* here; the React build is served as static files.
 */

import mongoose from 'mongoose';
import app from '../src/app.js';

// Reuse one connection across warm invocations
let connection = null;

export default async function handler(req, res) {
  if (!connection) {
    connection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      connection = null; // retry on the next request
      throw error;
    });
  }
  await connection;
  return app(req, res);
}
