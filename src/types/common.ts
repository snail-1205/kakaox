import {
  AttachmentApiService,
  Chat,
  DisplayUserInfo,
  KakaoTalkEvent,
  Long,
  ServiceApiClient,
} from "@snail-1205/android-loco";

export type Next = (...params: unknown[]) => unknown;

export type GuardFunction<Type = any> = (
  params: Type,
  next: Next,
  name: string,
  key: string
) => void;

export type DefaultFunction = (...params: any[]) => any;

export type EventOptions = {
  event: keyof KakaoTalkEvent;
};

type CommandType = "start" | "hear" | "include" | "always";

export type KatalkOption = {
  name: string;
  description?: string;
  prefixes: MaybeArray<string>;
};

export type CommandOptions = {
  type: CommandType;
  keyword?: MaybeArray<string>;
};

export type Interaction = {
  second: string;
  text: string;
  type: number;
  userId: string;
  nickname: string;
  logId: string;
  sendAt: Date;
  channelId: string;
  attachment: Record<string, any>;
  send: (chat: Chat | string) => any;
  sendMedia: (data: Buffer) => any;
  sendLong: (title: string, data: string) => any;
  getReplyLog: () => any;
  getReaders: (logId: Long) => any;
  getUsers: () => Promise<DisplayUserInfo[]>;
  react: (type: number, logId?: Long) => any;
};

export type ClientProps = {
  attachment: AttachmentApiService;
  userId: Long;
  sessionInfo: string;
  service: ServiceApiClient;
};

export type MaybeArray<T> = Array<T> | T;

export type Awaitable<T> = Promise<T> | T;
