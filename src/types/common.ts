import { Chat, KakaoTalkEvent } from "@snail-1205/android-loco";

export type EventOptions = {
  event: keyof KakaoTalkEvent;
};

export type CommandOptions = {
  keyword: MaybeArray<string>;
  type: "start" | "hear" | "include";
};

export type Interaction = {
  second: string;
  text: string;
  type: number;
  userId: string;
  nickname: string;
  logId: string;
  sendAt: Date;
  attachment: Record<string, any>;
  send: (chat: Chat | string) => any;
  sendMedia: (data: Buffer) => any;
};

export type MaybeArray<T> = Array<T> | T;

export type Awaitable<T> = Promise<T> | T;
