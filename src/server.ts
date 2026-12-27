import { createServer } from 'http';

import config from 'src/config';
import { app } from 'src/services/express';
import log from 'src/logger';
import userRouter from './routes/user';
import authRouter from './routes/auth';
import { Prisma } from './services/prisma';
import { databaseHealthcheck, serverHealth } from './routes/healthcheck';

const server = async () => {
    const httpServer = createServer(app);

    await Prisma.start();

    app.get('/health', serverHealth);
    app.get('/db-health', databaseHealthcheck);

    app.use('/api/auth', authRouter);
    app.use('/api/user', userRouter);

    await new Promise<void>((resolve, reject) => {
        httpServer.once('error', reject);
        httpServer.listen({ port: config.port }, resolve);
    });

    log.info({ port: config.port }, 'HTTP server listening');
};

server().catch((err: unknown) => {
    log.fatal({ err }, 'Server startup failed');
    process.exitCode = 1;
});
