import { MetadataStorage } from "../../logic";
import { KSchedule } from "../classes";
import { MethodDecoratorEx } from "../../types/decorators";
import { ScheduleOption } from "../../types";

export function Schedule(options: ScheduleOption): MethodDecoratorEx {
    return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
        const schedule = KSchedule.create(options, target.constructor.name, key, descriptor?.value);

        MetadataStorage.instance.addNode(schedule);
    };
}
