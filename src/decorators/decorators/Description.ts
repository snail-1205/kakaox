import { MetadataStorage } from "../../logic";
import { MethodDecoratorEx } from "../../types/decorators";
import { KDescription } from "../classes";

export function Description(description: string): MethodDecoratorEx {
    return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
        const desc = KDescription.create(target.constructor.name, key, description);
        MetadataStorage.instance.addNode(desc);
    };
}
