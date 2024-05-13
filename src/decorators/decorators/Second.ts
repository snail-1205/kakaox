import { ChannelSession, TalkChatData } from "@snail-1205/kakao-easy";
import { MetadataStorage, fromSecondString } from "../../logic";
import { ParameterDecoratorEx } from "../../types";
import { KParameter } from "../classes/KParameter";

export function Second(): ParameterDecoratorEx {
    return function (target: Record<string, any>, key: string, index: number) {
        const parser = ([data, channel]: [TalkChatData, ChannelSession]) => {
            return fromSecondString(data.text);
        };
        const parameter = KParameter.create({ parser }, target.constructor.name, key, index);

        MetadataStorage.instance.addNode(parameter);
    };
}
