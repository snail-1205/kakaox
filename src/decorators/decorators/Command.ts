import { MetadataStorage } from "../../logic";
import { KCommand, KGuard } from "../classes";
import { CommandOptions, GuardFunction } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";
import _ from "lodash";
import { TalkChatData, ChannelSession } from "@snail-1205/kakao-easy";

export function Command(options: CommandOptions): MethodDecoratorEx {
    return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
        const command = KCommand.create(options, target.constructor.name, key, descriptor?.value);

        const { keyword, type } = options;
        const keywordArray = Array.isArray(keyword) ? keyword : [keyword];

        command.keywords.push(
            ..._.chain(keywordArray)
                .compact()
                .map((v) => v.toString())
                .toArray()
                .value()
        );

        const fn: GuardFunction = ([data, channel]: [TalkChatData, ChannelSession], next) => {
            if (type == "always") return next();

            const prefixArray = command.prefixes.length == 0 ? [""] : command.prefixes;
            const array = prefixArray.map((v) => keywordArray.map((k) => `${v}${k}`)).flat();

            switch (type) {
                case "hear":
                    if (array.some((v) => v == data.text)) return next();
                    break;
                case "start":
                    if (array.some((v) => data.text.startsWith(v))) return next();
                    break;
                case "include":
                    if (array.some((v) => data.text.includes(v))) return next();
                    break;
                case "match":
                    if (options.keyword instanceof RegExp && options.keyword.test(data.text)) return next();
                    break;
                default:
                    if (array.some((v) => v == data.text)) return next();
                    break;
            }
        };

        const guard = KGuard.create(target.constructor.name, key, fn);

        MetadataStorage.instance.addNode(command);
        MetadataStorage.instance.addNode(guard);
    };
}
