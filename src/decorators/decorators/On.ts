import { MetadataStorage } from "../../logic";
import { KOn } from "../classes";
import { EventOptions } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";

export function On(options: EventOptions): MethodDecoratorEx {
  return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
    const on = KOn.create(
      {
        event: options.event,
      },
      target.constructor.name,
      key
    );
    on.executors.push(descriptor?.value);

    MetadataStorage.instance.addDecorator(on);
  };
}
