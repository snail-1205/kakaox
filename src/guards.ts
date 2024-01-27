import { TalkChatData, ChannelSession, KakaoTalkEvent, TalkOpenChannel } from "@snail-1205/kakao-easy";
import {
    ChannelGuardOption,
    ChatTypeGuardOption,
    GuardFunction,
    PermGuardOption,
    RepeatGuardOption,
    UserGuardOption
} from "./types";
import { MetadataStorage } from "./logic";
import _ from "lodash";

export const ChannelGuard: (option: ChannelGuardOption) => GuardFunction =
    (option) =>
    async ([data, channel]: [TalkChatData, ChannelSession], next) => {
        const openGuard = option.open == undefined || option.open == channel.isOpenChat();

        if (
            (!option.channels || option.includes == option.channels.some((v) => channel.channelId.toString() == v)) &&
            openGuard
        ) {
            next();
        }
    };

export const UserGuard: (option: UserGuardOption) => GuardFunction =
    (option) =>
    async ([data, channel]: [TalkChatData, ChannelSession], next) => {
        if (option.includes == option.userIds.some((v) => data.userId.toString() == v)) {
            next();
        }
    };

export const ChatTypeGuard: (option: ChatTypeGuardOption) => GuardFunction =
    ({ type: optionType }) =>
    async ([data, channel]: [TalkChatData, ChannelSession], next) => {
        if (Array.isArray(optionType) ? optionType.includes(data.chat.type) : data.chat.type == optionType) {
            next();
        }
    };

export const NotCommand: GuardFunction = async ([data, channel]: [TalkChatData, ChannelSession], next) => {
    if (MetadataStorage.instance.prefixes.every((v) => !data.text.startsWith(v))) {
        next();
    }
};

export const Admin: GuardFunction = async ([data, channel]: [TalkChatData, ChannelSession], next) => {
    if (MetadataStorage.instance.admins.has(data.userId.toString())) {
        next();
    }
};

export const LockGuard: (callback?: KakaoTalkEvent["message"]) => GuardFunction =
    (callback = () => {}) =>
    async ([data, channel]: [TalkChatData, ChannelSession], next, name, key) => {
        const id = `${name}-${key}`;
        if (MetadataStorage.instance.locks.has(id)) {
            const lock = MetadataStorage.instance.locks.get(id);
            if (lock) {
                callback(data, channel);
                return;
            }
        }
        MetadataStorage.instance.locks.set(id, true);
        await next();
        MetadataStorage.instance.locks.set(id, false);
    };

/**
 * Math.random() < rate
 * @param rate
 * @returns
 */
export const Random: (rate: number) => GuardFunction =
    (rate) =>
    async ([data, channel]: [TalkChatData, ChannelSession], next) => {
        if (Math.random() < rate) {
            next();
        }
    };

export const Debounce: (wait: number) => GuardFunction = (wait) => {
    const load = _.debounce(async ([data, channel]: [TalkChatData, ChannelSession], next) => {
        next();
    }, wait);
    return load;
};

export const Repeat: (option?: RepeatGuardOption) => GuardFunction =
    ({ repeat = 1, gap = 500, runOnStart = false } = {}) =>
    async ([]: [TalkChatData, ChannelSession], next) => {
        if (runOnStart) next();
        for (let a = 0; a < repeat; a++) {
            await new Promise((res) => setTimeout(res, gap));
            next();
        }
    };

export const PermGuard: (option: PermGuardOption) => GuardFunction =
    ({ perms }) =>
    async ([data, channel]: [TalkChatData, ChannelSession], next) => {
        if (!(channel instanceof TalkOpenChannel)) return;
        const user = (channel as TalkOpenChannel).getUserInfo(data.userId);
        if (!user) return;
        if (perms.includes(user.mt)) {
            next();
        }
    };
