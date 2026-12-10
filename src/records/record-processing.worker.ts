import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { RecordProcessingProcessor } from './processors/record-processing.processor';
import { RecordProcessingJobData } from './record-processing.queue';

@Injectable()
export class RecordProcessingWorker implements OnModuleInit {
  private worker?: Worker<RecordProcessingJobData>;
  private readonly logger = new Logger(RecordProcessingWorker.name);

  constructor(private readonly processor: RecordProcessingProcessor) {}

  async onModuleInit() {
    if (process.env.USE_REDIS !== 'true') {
      return;
    }

    try {
      const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
        maxRetriesPerRequest: null,
        lazyConnect: true,
      });

      await connection.connect();
      if (connection.status !== 'ready') {
        this.logger.warn('Redis worker connection did not become ready; record processing will fall back inline.');
        return;
      }

      this.worker = new Worker<RecordProcessingJobData>('record-processing', async (job) => {
        return this.processor.process(job.data);
      }, { connection });
    } catch (error) {
      this.logger.warn(
        `Redis worker unavailable; record processing will fall back inline: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
