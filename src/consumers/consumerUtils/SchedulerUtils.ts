import cron from 'cron-parser';
import mongoose, { Types } from 'mongoose';
import {
  ITaskExecution,
  TASK_EXECUTION_STATUS,
  TaskExecutionModel,
} from '../../models/TaskExecutionModel';
import {
  ISchedulerTask,
  SchedulerTaskModel,
} from '../../models/SchedulerModel';
export class SchedulerUtils {
  /**
   * Fetch next cron run time
   * @param pattern
   * @returns
   */
  static getNextCronRun(pattern: string) {
    const expression = cron.parse(pattern);
    const nextRunDate = expression.next().toDate();
    return nextRunDate;
  }

  /**
   * Mark job as completed
   * @param taskId
   * @param response
   */
  static async markJobCompleted(taskId: Types.ObjectId, response: any) {
    await TaskExecutionModel.updateOne(
      {
        _id: taskId,
      },
      {
        $set: {
          status: TASK_EXECUTION_STATUS.COMPLETED,
          finishedAt: new Date(),
          response: response.data,
        },
      }
    ).exec();
  }

  /**
   * Saving next run time
   * @param task
   */
  static async prepareNextRun(task: ISchedulerTask) {
    const { pattern } = task;
    const nextRun = SchedulerUtils.getNextCronRun(pattern);
    const taskExecution: ITaskExecution = {
      _id: new mongoose.Types.ObjectId(),
      taskId: task._id,
      scheduledAt: nextRun,
      status: TASK_EXECUTION_STATUS.PENDING,
    };

    const [taskExecDoc, updateRes] = await Promise.all([
      new TaskExecutionModel(taskExecution).save(),
      SchedulerTaskModel.updateOne(
        {
          _id: task._id,
        },
        {
          $set: {
            nextRunId: taskExecution._id,
          },
        }
      ).exec(),
    ]);
  }
}
