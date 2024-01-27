import { Decorator, ParameterOption, ParserFunction } from "../../types/common.js";

export class KParameter implements Decorator {
    parserFn: ParserFunction = (...params) => {
        return params;
    };

    protected constructor(
        public option: ParameterOption,
        public name: string,
        public key: string,
        public index: number
    ) {
        this.parserFn = option.parser;
    }

    static create(data: ParameterOption, name: string, key: string, index: number): KParameter {
        return new KParameter(data, name, key, index);
    }
}
