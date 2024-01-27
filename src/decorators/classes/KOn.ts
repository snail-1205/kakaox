import { KakaoTalkEvent } from "@snail-1205/kakao-easy";
import { Method } from "./Method.js";
import { Decorator, DefaultFunction } from "../../types/common.js";

type CreateStructure = {
    event: keyof KakaoTalkEvent;
};

/**
 * @category Decorator
 */
export class KOn extends Method implements Decorator {
    public event: keyof KakaoTalkEvent;

    protected constructor(
        data: CreateStructure,
        public name: string,
        public key: string,
        public descriptor: DefaultFunction
    ) {
        super(descriptor);
        this.event = data.event;
    }

    static create(data: CreateStructure, name: string, key: string, descriptor: DefaultFunction): KOn {
        return new KOn(data, name, key, descriptor);
    }

    parseParams(...params: unknown[]) {
        return params;
    }
}
