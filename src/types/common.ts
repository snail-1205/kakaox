import {
    Chat,
    ChatLog,
    DeleteMsgRes,
    DisplayUserInfo,
    KakaoTalkEvent,
    Long,
    OpenUserPerm,
    UploadMediaRes,
    WriteRes
} from "@snail-1205/kakao-easy";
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

//Gaurds
export type ChannelGuardOption = {
    channels?: string[];
    includes?: boolean;
    open?: boolean;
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

export type ChatTypeGuardOption = {
    type: MaybeArray<number>;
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

export type ChannelProps = {
    channelId: string;
    channelName: string;
    session: TalkSession;
    send: (chat: Chat | string) => Promise<WriteRes>;
    sendMedia: (type: number, form: MediaForm) => Promise<ChatLog>;
    sendPhoto: (buffers: MaybeArray<Buffer>) => Promise<Array<ChatLog>>;
    sendVideo: (buffer: Buffer) => Promise<ChatLog>;
    sendLong: (title: string, data: string) => Promise<WriteRes>;
    getUser: (userId: string) => DisplayUserInfo | undefined;
    getUsers: () => DisplayUserInfo[];
    share: (linkId: string) => any;
    express: (data: any) => any;
    getPosts: () => Promise<any>;
    getPost: (postId: string) => Promise<any>;
    deleteChat: (logId: string) => Promise<DeleteMsgRes>;
};

export type ScheduleProps = ChannelProps;

export type Interaction = {
    text: string;
    type: number;
    userId: string;
    nickname: string;
    logId: string;
    sendAt: Date;
    channelType: string;
    attachment: Record<string, any>;
    mentions?: { user_id: Long; len: Long; at: Long[] }[];
    match: RegExpExecArray | null;
    getReplyLog: () => Promise<ChatLog | undefined>;
    react: (type: number, logId?: Long) => any;
    getReaders: (logId: Long) => Promise<DisplayUserInfo[]>;
} & ChannelProps;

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
