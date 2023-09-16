import { MetadataStorage } from "../../logic";
import { KSchedule } from "../classes";
import { ScheduleOptions } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";

export function Schedule(options: ScheduleOptions): MethodDecoratorEx {
  return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
    const schedule = KSchedule.create(options, target.constructor.name, key, descriptor?.value);

    MetadataStorage.instance.addNode(schedule);
  };
}
