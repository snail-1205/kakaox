import { TalkChatData, ChannelSession } from "@snail-1205/android-loco";
import { GuardFunction } from "./types";

export const ChannelGuard: (...channels: string[]) => GuardFunction =
  (...channels) =>
  async ([data, channel]: [TalkChatData, ChannelSession], next) => {
    if (channels.some((v) => channel.channelId.toString() == v)) {
      await next();
    }
  };
