import axios from 'axios';
import { Job } from 'bullmq';
import { SchedulerTaskModel } from '../models/SchedulerModel';
import {
  TASK_EXECUTION_STATUS,
  TaskExecutionModel,
} from '../models/TaskExecutionModel';
import { SchedulerUtils } from './consumerUtils/SchedulerUtils';
import mongoose, { Types } from 'mongoose';

const AXIOS_REQUEST_TIMEOUT = 10 * 60 * 1000;
export class SchedulerTasks {
  static async recurringHandler(job: Job) {
    const { data } = job;

    const { taskId } = data;

    try {
      const task = await SchedulerTaskModel.findById(taskId).lean().exec();

      const { requestBody, nextRunId } = task;

      await TaskExecutionModel.updateOne(
        {
          _id: nextRunId,
        },
        {
          $set: {
            status: TASK_EXECUTION_STATUS.RUNNING,
            startedAt: new Date(),
          },
        }
      ).exec();

      const response = await axios({
        method: requestBody.method,
        headers: requestBody.headers,
        data: requestBody.data,
        url: requestBody.url,
        timeout: AXIOS_REQUEST_TIMEOUT,
      });

      await SchedulerUtils.markJobCompleted(nextRunId, response);

      await SchedulerUtils.prepareNextRun(task);
    } catch (err) {
      console.error({
        message: 'There was an error',
        error: err.message,
        taskId,
      });
      throw err;
    }
  }
}
