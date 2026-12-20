import { startServer } from './backend/server.js';

startServer().catch((err: unknown) => {
  console.error('[Fatal] Server startup failed:', err);
  process.exit(1);
});
