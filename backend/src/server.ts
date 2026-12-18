import { app } from './app.js';
import { env } from './config/env.js';
import { db } from './lib/db.js';

const server = app.listen(env.PORT, () => {
  console.info(`Crystal People API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

function shutdown(signal: string) {
  console.info(`${signal} received; closing HTTP server.`);
  server.close((error) => {
    if (error) {
      console.error('Error while closing HTTP server.', error);
      process.exitCode = 1;
    }
    void db.end();
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
