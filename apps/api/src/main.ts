import { createApp } from './app';
import { env } from './config/env';
import { connectRedis } from './lib/redis';
import { prisma } from './lib/prisma';
import { logger } from './lib/logger';
import { startCronJobs } from './jobs/cron';

async function bootstrap() {
  logger.info('boot', 'starting salon API...');

  const redisOk = await connectRedis();
  logger.info('boot', `redis: ${redisOk ? 'connected' : 'skipped'}`);

  await prisma.$connect();
  logger.info('boot', 'database connected');

  startCronJobs();

  const app = createApp();
  app.listen(env.port, () => {
    logger.info('boot', `API listening on http://localhost:${env.port}`);
    logger.info('boot', `health → http://localhost:${env.port}/health`);
    logger.info('boot', `CORS origin: ${env.corsOrigin}`);
  });
}

bootstrap().catch((err) => {
  logger.error('boot', 'Failed to start API', err);
  process.exit(1);
});
