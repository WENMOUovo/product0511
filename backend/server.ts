import 'dotenv/config';
import express, { ErrorRequestHandler } from 'express';
import path from 'path';
import passport from 'passport';

import './config/passport';
import { connectDatabase } from './db';
import { SERVER_CONFIG } from './config/constants';
import { errorHandler } from './middleware/errorHandler';

async function start(): Promise<void> {
  await connectDatabase();

  const [{ default: uploadRoutes }, { default: authRoutes }, { default: stallRoutes }, { default: adminRoutes }] =
    await Promise.all([
      import('./routes/upload'),
      import('./routes/auth'),
      import('./routes/stalls'),
      import('./routes/admin'),
    ]);

  const app = express();

  app.use(express.json());
  app.use(passport.initialize());

  const REACT_BUILD_FOLDER = path.join(__dirname, '..', 'frontend', 'dist');
  app.use(
    express.static(REACT_BUILD_FOLDER, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.css') || filePath.endsWith('.js')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      },
    })
  );

  app.use(
    '/assets',
    express.static(path.join(REACT_BUILD_FOLDER, 'assets'), {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.css') || filePath.endsWith('.js')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      },
    })
  );

  app.use('/api/auth', authRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/stalls', stallRoutes);
  app.use('/api/admin', adminRoutes);

  app.get('*', (_req, res) => {
    res.sendFile(path.join(REACT_BUILD_FOLDER, 'index.html'));
  });

  app.use(errorHandler as ErrorRequestHandler);

  app.listen(SERVER_CONFIG.PORT, () => {
    console.log(`Server ready on port ${SERVER_CONFIG.PORT}`);
  });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
