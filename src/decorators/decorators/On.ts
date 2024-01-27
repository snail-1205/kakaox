import { MetadataStorage } from "../../logic";
import { KOn } from "../classes";
import { EventOptions } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";

export function On(options: EventOptions): MethodDecoratorEx {
    return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
        MetadataStorage.instance.addNode(
            KOn.create(
                {
                    event: options.event
                },
                target.constructor.name,
                key,
                descriptor?.value
            )
        );
    };
}
