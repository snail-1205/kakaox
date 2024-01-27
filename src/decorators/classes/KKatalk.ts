import { KatalkOption } from "../../types";

export class KKatalk {
    name: string;
    description: string;

    protected constructor(public options: KatalkOption) {
        this.name = options.name;
        this.description = options.description || options.name;
    }

    static create(option: KatalkOption): KKatalk {
        return new KKatalk(option);
    }
}
