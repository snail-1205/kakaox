import { Decorator, DefaultFunction, ScheduleStructure } from "../../types/common.js";

/**
 * @category Decorator
 */
export class KSchedule implements Decorator {
  channelIds: string[] = [];

  protected constructor(
    public structure: ScheduleStructure,
    public name: string,
    public key: string,
    public descriptor: DefaultFunction
  ) {}

  static create(
    data: ScheduleStructure,
    name: string,
    key: string,
    descriptor: DefaultFunction
  ): KSchedule {
    return new KSchedule(data, name, key, descriptor);
  }
}
