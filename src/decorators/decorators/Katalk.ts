import { MetadataStorage } from "../../logic";
import { KKatalk } from "../classes";
import { ClassDecoratorEx } from "../../types/decorators";
import { KatalkOption } from "../../types";

export function Katalk(option: Partial<Omit<KatalkOption, "name">> = {}): ClassDecoratorEx {
    return function (target: Record<string, any>) {
        const clazz = target as unknown as new () => unknown;
        const instance = KKatalk.create({
            name: clazz.name,
            description: option.description,
            prefixes: option.prefixes || [],
            channelOption: option.channelOption,
            userOption: option.userOption
        });
        MetadataStorage.instance.addRoot(instance);
    };
}
