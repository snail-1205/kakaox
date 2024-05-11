import { ChannelSession, TalkChatData } from "@snail-1205/kakao-easy";
import { MetadataStorage } from "../../logic";
import { ParameterDecoratorEx, ParameterOption } from "../../types";
import { KParameter } from "../classes/KParameter";

type NumberParameterOption = {
    predicator?: (num: number) => boolean;
    isInteger?: boolean;
    default?: number;
};

export function NumberParam(options: NumberParameterOption = { isInteger: false }): ParameterDecoratorEx {
    return function (target: Record<string, any>, key: string, index: number) {
        const parser = ([data, channel]: [TalkChatData, ChannelSession]) => {
            if (!data.text) return false;

            const [, num] = data.text.split(" ");
            if (!num || Number.isNaN(+num)) return options.default;
            if (!options.isInteger || +num % 1 !== 0) return false;
            if (!options.predicator || options.predicator(+num)) return +num;
        };
        const parameter = KParameter.create({ parser }, target.constructor.name, key, index);

        MetadataStorage.instance.addNode(parameter);
    };
}
