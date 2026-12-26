import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { checkDatabaseConnection } from './config/db.js';
import apiRouter from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded prescription images
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

// API Routes
app.use('/api', apiRouter);

// Error Handler
app.use(errorHandler);

app.listen(env.port, async () => {
  console.log(`Shri Sai Medical API running on http://localhost:${env.port}`);
  try {
    await checkDatabaseConnection();
    console.log('MySQL database connection verified.');
  } catch (err) {
    console.warn('Warning: MySQL not connected yet ->', err.message);
  }
});
