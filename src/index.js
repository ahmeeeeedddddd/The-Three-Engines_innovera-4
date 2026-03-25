// src/index.js
import { Worker, NativeConnection } from '@temporalio/worker';
import { Client, Connection } from '@temporalio/client';
import express from 'express';
import * as activities from './activities.js';
import applicationRoutes from './routes/applications.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const TEMPORAL_ADDRESS = process.env.TEMPORAL_ADDRESS || 'localhost:7233';

async function main() {
  // Separate connections for Worker and Client
  const workerConnection = await NativeConnection.connect({
    address: TEMPORAL_ADDRESS,
  });

  const clientConnection = await Connection.connect({
    address: TEMPORAL_ADDRESS,
  });

  // Temporal Worker
  const worker = await Worker.create({
    connection: workerConnection,
    workflowsPath: new URL('./workflow.js', import.meta.url).pathname,
    activities,
    taskQueue: 'loan-screening',
  });

  // Temporal Client
  const temporalClient = new Client({ connection: clientConnection });

  // Express App
  const app = express();
  app.use(express.json());
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/applications', applicationRoutes(temporalClient));

  // Run both concurrently
  await Promise.all([
    worker.run(),
    new Promise((resolve, reject) => {
      app.listen(PORT, () => {
        console.log(`[Server] Listening on port ${PORT}`);
        resolve();
      }).on('error', reject);
    }),
  ]);
}

main().catch((err) => {
  console.error('[Fatal]', err);
  process.exit(1);
});