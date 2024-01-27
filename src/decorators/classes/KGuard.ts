import { Decorator, GuardFunction } from "../../types";

export class KGuard implements Decorator {
    protected constructor(public name: string, public key: string, public func: GuardFunction) {}

    static create(name: string, key: string, func: GuardFunction): KGuard {
        return new KGuard(name, key, func);
    }
}
