import { ConsumerWrapper } from './QueueConsumer';
import { queueConfigs } from './queue.config';

const consumers: ConsumerWrapper[] = [];

export function initQueues() {
  queueConfigs.forEach(({ name, handler }) => {
    const consumer = new ConsumerWrapper(name, handler);
    consumer.start();
    consumers.push(consumer);
  });

  console.log('✅ All queues initialized');
}

export function stopQueues() {
  return Promise.all(consumers.map((c) => c.stop()));
}
