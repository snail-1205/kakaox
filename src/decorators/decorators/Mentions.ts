import { ChannelSession, TalkChatData } from "@snail-1205/kakao-easy";
import { MetadataStorage } from "../../logic";
import { ParameterDecoratorEx } from "../../types";
import { KParameter } from "../classes/KParameter";

export function Mentions(): ParameterDecoratorEx {
    return function (target: Record<string, any>, key: string, index: number) {
        const parser = ([data, channel]: [TalkChatData, ChannelSession]) => {
            const mentions = (data.attachment() as any).mentions;
            if (!mentions) return false;
            return mentions.map((v: any) => v.user_id.toString());
        };
        const parameter = KParameter.create({ parser }, target.constructor.name, key, index);

        MetadataStorage.instance.addNode(parameter);
    };
}
