import { Decorator } from "../../types";

export class KDescription implements Decorator {
    protected constructor(public name: string, public key: string, public description: string) {}

    static create(name: string, key: string, description: string): KDescription {
        return new KDescription(name, key, description);
    }
}
