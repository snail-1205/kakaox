import { MetadataStorage } from "../../logic";
import { GuardFunction } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";
import { KGuard } from "../classes";

export function Guard(...fns: Array<GuardFunction>): MethodDecoratorEx {
    return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
        for (const fn of fns) {
            const guard = KGuard.create(target.constructor.name, key, fn);
            MetadataStorage.instance.addNode(guard);
        }
    };
}
