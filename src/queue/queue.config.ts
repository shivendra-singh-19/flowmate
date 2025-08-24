import { SchedulerTasks } from '../consumers/SchedulerTasks';

export const queueConfigs: { name: string; handler: any }[] = [
  {
    name: 'scheduler',
    handler: SchedulerTasks.recurringHandler,
  },
];
