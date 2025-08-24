import { Worker } from 'bullmq';
import config from '../server/config';

const redis = config.get('redis');
export class ConsumerWrapper {
  private worker: Worker;

  constructor(queueName: string, processor: (job: any) => Promise<any>) {
    this.worker = new Worker(queueName, processor, {
      connection: { host: redis.host, port: redis.port },
    });
  }

  start() {
    this.worker.on('completed', (job) =>
      console.log(`✅ Job ${job.id} in ${job.queueName} completed`)
    );

    this.worker.on('failed', (job, err) =>
      console.error(`❌ Job ${job?.id} failed:`, err)
    );
  }

  async stop() {
    await this.worker.close();
  }
}
