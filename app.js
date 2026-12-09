import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { firebaseReady } from './config/firebase.js';
import { cloudinaryReady } from './config/cloudinary.js';
import usersRouter from './routes/users.js';
import listingsRouter from './routes/listings.js';
import uploadRouter from './routes/upload.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: env.frontendOrigin === '*' ? true : env.frontendOrigin.split(',').map((s) => s.trim()), credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'campusnest-backend', firebaseReady, cloudinaryReady });
});

app.use('/api/users', usersRouter);
app.use('/api/listings', listingsRouter);
app.use('/api/upload', uploadRouter);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

export default app;
