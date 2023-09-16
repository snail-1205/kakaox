import { TalkChatData, ChannelSession, KakaoTalkEvent } from "@snail-1205/android-loco";
import { GuardFunction } from "./types";
import { MetadataStorage } from "./logic";

type ChannelGuardOption = {
  channels: string[];
  includes: boolean;
};

export const ChannelGuard: (option: ChannelGuardOption) => GuardFunction =
  (option) =>
  async ([data, channel]: [TalkChatData, ChannelSession], next) => {
    if (option.includes == option.channels.some((v) => channel.channelId.toString() == v)) {
      await next();
    }
  };

type UserGuardOption = {
  userIds: string[];
  includes: boolean;
};

export const UserGuard: (option: UserGuardOption) => GuardFunction =
  (option) =>
  async ([data, channel]: [TalkChatData, ChannelSession], next) => {
    if (option.includes == option.userIds.some((v) => data.userId.toString() == v)) {
      await next();
    }
  };

type ChatTypeGuardOption = {
  type: number;
};

export const ChatTypeGuard: (option: ChatTypeGuardOption) => GuardFunction =
  (option) =>
  async ([data, channel]: [TalkChatData, ChannelSession], next) => {
    if (data.chat.type == option.type) {
      await next();
    }
  };

export const NotCommand: GuardFunction = async (
  [data, channel]: [TalkChatData, ChannelSession],
  next
) => {
  if (MetadataStorage.instance.prefixes.every((v) => !data.text.startsWith(v))) {
    await next();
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
