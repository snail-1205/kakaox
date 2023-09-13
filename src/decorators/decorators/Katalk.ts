import { MetadataStorage } from "../../logic";
import { KKatalk } from "../classes";
import { ClassDecoratorEx } from "../../types/decorators";

export function Katalk(): ClassDecoratorEx {
  return function (target: Record<string, any>) {
    const clazz = target as unknown as new () => unknown;
    const instance = KKatalk.create(clazz.name);
    MetadataStorage.instance.addKatalk(instance);
  };
}
