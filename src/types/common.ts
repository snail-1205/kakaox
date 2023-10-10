import { Chat, DisplayUserInfo, KakaoTalkEvent, Long, OpenUserPerm } from "@snail-1205/kakao-easy";
import { ApiClientX } from "../client/api-client";
import { TalkSession, MediaForm } from "@snail-1205/kakao-easy";

export type Next = (...params: unknown[]) => void;

export type GuardFunction<Type = any> = (params: Type, next: Next, name: string, key: string) => void;

export type ParserFunction<Type = any> = (params: Type) => any;

export type DefaultFunction = (...params: any[]) => any;

export type EventOptions = {
  event: keyof KakaoTalkEvent;
};

type CommandType = "start" | "hear" | "include" | "always" | "match";

export type ChannelGuardOption = {
  channels: string[];
  includes: boolean;
};

export type RepeatGuardOption = {
  repeat?: number;
  gap?: number;
  runOnStart?: boolean;
};

export type PermGuardOption = {
  perms: OpenUserPerm[];
};

export type UserGuardOption = {
  userIds: string[];
  includes: boolean;
};

export type KatalkOption = {
  name: string;
  description?: string;
  channelOption?: ChannelGuardOption;
  userOption?: UserGuardOption;
  prefixes: MaybeArray<string>;
};

export type ParameterOption = {
  parser: ParserFunction;
};

export interface Decorator {
  key: string;
  name: string;
}

export interface Root {
  name: string;
}

export type CommandOptions = {
  type?: CommandType;
  keyword?: MaybeArray<string> | RegExp;
};

export type ScheduleProps = {
  send: (chat: Chat | string) => any;
  sendMedia: (type: number, form: MediaForm) => any;
  sendPhoto: (buffer: Buffer) => any;
  sendVideo: (buffer: Buffer) => any;
  sendMultiPhoto: (buffers: Buffer[]) => any;
  sendLong: (title: string, data: string) => any;
  channelId: string;
  channelName: string;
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
  channelName: string;
  attachment: Record<string, any>;
  match: RegExpExecArray | null;
  session: TalkSession;
  send: (chat: Chat | string | number) => any;
  sendMedia: (type: number, form: MediaForm) => any;
  sendPhoto: (buffer: Buffer) => any;
  sendVideo: (buffer: Buffer) => any;
  sendMultiPhoto: (buffers: Buffer[]) => any;
  sendLong: (title: string, data: string) => any;
  getReplyLog: () => any;
  getReaders: (logId: Long) => Promise<DisplayUserInfo[]>;
  getUsers: () => Promise<DisplayUserInfo[]>;
  react: (type: number, logId?: Long) => any;
  share: (linkId: string) => any;
  express: (data: any) => any;
};

export type ClientProps = {
  api: ApiClientX;
  session: TalkSession;
};

export type ScheduleOption = {
  type: "schedule" | "callback" | "random";
  startNow?: boolean;
  schedule?: string;
  callback?: () => number;
};

export type MaybeArray<T> = Array<T> | T;

export type Awaitable<T> = Promise<T> | T;
