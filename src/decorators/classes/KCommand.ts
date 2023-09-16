import { ChannelSession, Chat, Long, TalkChatData } from "@snail-1205/android-loco";
import { Method } from "./Method.js";
import {
  ClientProps,
  CommandOptions,
  Decorator,
  DefaultFunction,
  Interaction,
} from "../../types/common.js";
import { MetadataStorage, fromSecondString } from "../../logic/index.js";

export class KCommand extends Method implements Decorator {
  public prefixes: string[] = [];

  protected constructor(
    public option: CommandOptions,
    public name: string,
    public key: string,
    descriptor: DefaultFunction
  ) {
    super(descriptor);
  }

  static create(
    option: CommandOptions,
    name: string,
    key: string,
    descriptor: DefaultFunction
  ): KCommand {
    return new KCommand(option, name, key, descriptor);
  }

  addPrefix(prefix: string) {
    this.prefixes.push(prefix);
  }

  async parseParams(
    data: TalkChatData,
    channel: ChannelSession,
    { api, session }: ClientProps
  ): Promise<Interaction> {
    const user = (await channel.getAllUserInfo()).find((v) => v.userId.eq(data.userId));

    const send = async (chat: Chat | string) => {
      MetadataStorage.instance.actionQueue.add(async () => {
        await channel.sendChat(chat);
      });
    };

    const sendLong = async (title: string, data: string) => {
      MetadataStorage.instance.actionQueue.add(async () => {
        const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
        if (res.success) {
          await channel.sendChat({
            text: title,
            attachment: { path: res.result.path, sd: true },
          } as any);
        }
      });
    };

    const sendMedia = async (data: Buffer) => {
      MetadataStorage.instance.actionQueue.add(() => {
        channel.sendMedia(3, {
          name: "123",
          file: data,
          width: 500,
          height: 500,
          extname: "mp4",
        });
      });
    };

    const getReplyLog = async () => {
      const logId = new Long((data.attachment() as any).src_logId.value);
      console.log(logId.subtract(1));
      const res = await channel.getChatListFrom(logId.subtract(1));
      return res[0];
    };

    const getReaders = async (logId: Long) => {
      return channel.getReaders(logId);
    };

    const getUsers = async () => {
      return channel.getAllUserInfo();
    };

    const react = async (type: number, logId = data.logId) => {
      await api.service.react.reactMessage(channel.channelId.toString(), logId.toString(), type);
    };

    const share = async (linkId: string) => {
      return api.moim.share(linkId);
    };

    const match =
      this.option.type == "match" ? (this.option.keyword as RegExp).exec(data.text) : null;

    return {
      second: fromSecondString(data.text),
      text: data.text,
      match,
      type: data.chat.type,
      userId: data.userId.toString(),
      nickname: user?.nickName || "no name",
      logId: data.logId.toString(),
      sendAt: data.sendAt,
      channelId: channel.channelId.toString(),
      attachment: data.attachment(),
      session,
      send,
      sendLong,
      sendMedia,
      getReplyLog,
      getReaders,
      getUsers,
      react,
      share,
    };
  }
}
