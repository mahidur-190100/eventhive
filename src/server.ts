import app from './app';
import config from './config';
import { initDB } from './db';

initDB()
  .then(() => {
    console.log('users table ready');
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
  });