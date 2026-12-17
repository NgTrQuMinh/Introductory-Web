const app = require('./app');
const env = require('./config/env');
const { logger, serializeError } = require('./config/logger');
const { connectDatabase, disconnectDatabase, getDbState } = require('./config/db');

async function start() {
  await connectDatabase();

  const server = app.listen(env.port, () => {
    logger.info('Máy chủ đã khởi động', {
      module: 'server',
      url: `http://localhost:${env.port}`,
      port: env.port,
      nodeEnv: env.nodeEnv,
      appName: env.appName,
      db: getDbState(),
    });
  });

  const shutdown = async (signal) => {
    logger.info('Nhận tín hiệu dừng máy chủ, đang dừng...', { module: 'server', signal });
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Promise bị từ chối không xử lý', {
      module: 'server',
      err: serializeError(reason),
    });
  });
}

start();
