import {
  AttachmentApiService,
  ChannelSession,
  Chat,
  Long,
  TalkChatData,
} from "@snail-1205/android-loco";
import { Decorator, Method } from "./Method.js";
import { ClientProps, CommandOptions, DefaultFunction, Interaction } from "../../types/common.js";
import { MetadataStorage, fromSecondString } from "../../logic/index.js";

export class KCommand extends Method implements Decorator {
  public prefixes: string[] = [];

  protected constructor(
    data: CommandOptions,
    public name: string,
    public key: string,
    descriptor: DefaultFunction
  ) {
    super(descriptor);
  }

  static create(
    data: CommandOptions,
    name: string,
    key: string,
    descriptor: DefaultFunction
  ): KCommand {
    return new KCommand(data, name, key, descriptor);
  }

  addPrefix(prefix: string) {
    this.prefixes.push(prefix);
  }

  async parseParams(
    data: TalkChatData,
    channel: ChannelSession,
    { attachment, service }: ClientProps
  ): Promise<Interaction> {
    const user = (await channel.getAllUserInfo()).find((v) => v.userId.eq(data.userId));

    const send = async (chat: Chat | string) => {
      MetadataStorage.instance.actionQueue.add(async () => {
        await channel.sendChat(chat);
      });
    };

    const sendLong = async (title: string, data: string) => {
      MetadataStorage.instance.actionQueue.add(async () => {
        const res = await attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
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
      await service.react.reactMessage(channel.channelId.toString(), logId.toString(), type);
    };

    return {
      second: fromSecondString(data.text),
      text: data.text,
      type: data.chat.type,
      userId: data.userId.toString(),
      nickname: user?.nickName || "no name",
      logId: data.logId.toString(),
      sendAt: data.sendAt,
      channelId: channel.channelId.toString(),
      attachment: data.attachment(),
      send,
      sendLong,
      sendMedia,
      getReplyLog,
      getReaders,
      getUsers,
      react,
    };
  }
}
