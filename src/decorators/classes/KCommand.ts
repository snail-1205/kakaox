import { ChannelSession, TalkChatData } from "@snail-1205/kakao-easy";
import { Method } from "./Method";
import {
    Awaitable,
    ClientProps,
    CommandOptions,
    Decorator,
    DefaultFunction,
    Interaction,
    ParserFunction
} from "../../types";
import { interactionConstructor } from "../interaction-constructor";

export class KCommand extends Method implements Decorator {
    public prefixes: string[] = [];
    public keywords: string[] = [];
    public parsers: [number, ParserFunction][] = [];

    protected constructor(
        public option: CommandOptions,
        public name: string,
        public key: string,
        descriptor: DefaultFunction
    ) {
        super(descriptor);
    }

    static create(option: CommandOptions, name: string, key: string, descriptor: DefaultFunction): KCommand {
        return new KCommand(option, name, key, descriptor);
    }

    addPrefix(prefix: string) {
        this.prefixes.push(prefix);
    }

    /**
     * MetadataStorage의 buildCommands에서 실행됨
     */

    get execute() {
        return (data: TalkChatData, channel: ChannelSession, props: ClientProps): Awaitable<unknown> => {
            return this.getFunction()(data, channel, props);
        };
    }

    override getFunction() {
        return async (data: TalkChatData, channel: ChannelSession, props: ClientProps) => {
            const interaction = this.parseParams(data, channel, props);
            const params = Array.from({ length: this.parsers.length + 1 });
            for (const [index, parser] of this.parsers) {
                const payload = parser([data, channel]);
                if (!payload) return;
                params[index] = payload;
            }
            for (const index in params) {
                if (!params[index]) params[index] = interaction;
            }

            await this.mainFn(...params);
        };
    }

    parseParams(data: TalkChatData, channel: ChannelSession, clientProps: ClientProps): Interaction {
        return interactionConstructor(this, data, channel, clientProps);
    }
}
