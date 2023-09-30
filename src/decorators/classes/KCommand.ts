import { ChannelSession, Chat, Long, MediaForm, TalkChatData } from "@snail-1205/kakao-easy";
import { Method } from "./Method.js";
import {
  Awaitable,
  ClientProps,
  CommandOptions,
  Decorator,
  DefaultFunction,
  Interaction,
  ParserFunction,
} from "../../types/common.js";
import { MetadataStorage, fromSecondString } from "../../logic/index.js";
import sizeOf from "image-size";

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

  get execute() {
    return (data: TalkChatData, channel: ChannelSession, props: ClientProps): Awaitable<unknown> => {
      return this.getFunction()(data, channel, props);
    };
  }

  override getFunction() {
    return async (data: TalkChatData, channel: ChannelSession, props: ClientProps) => {
      const interaction = await this.parseParams(data, channel, props);
      const params = Array.from({ length: this.parsers.length + 1 });
      for (const [index, parser] of this.parsers) {
        const payload = parser([data, channel]);
        if (!payload) return;
        params[index] = payload;
      }
      for (const index in params) {
        if (!params[index]) params[index] = interaction;
      }
      if (!(await this.predicator(interaction))) return;

      await this.mainFn(...params);
    };
  }

  async parseParams(data: TalkChatData, channel: ChannelSession, { api, session }: ClientProps): Promise<any> {
    const user = (await channel.getAllUserInfo()).find((v) => v.userId.eq(data.userId));

    const send = async (chat: Chat | string | number) => {
      return new Promise((resolve) => {
        MetadataStorage.instance.actionQueue.add(async () => {
          resolve(await channel.sendChat(typeof chat == "number" ? chat.toString() : chat));
        });
      });
    };

    const sendLong = async (title: string, data: string) => {
      return new Promise((resolve) => {
        MetadataStorage.instance.actionQueue.add(async () => {
          const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
          if (res.success) {
            resolve(
              await channel.sendChat({
                text: title,
                attachment: { path: res.result.path, sd: true },
              } as any)
            );
          }
        });
      });
    };

    const sendMedia = async (type: number, form: MediaForm) => {
      return new Promise((resolve) => {
        MetadataStorage.instance.actionQueue.add(async () => {
          resolve(await channel.sendMedia(type, form));
        });
      });
    };

    const sendPhoto = async (buffer: Buffer) => {
      return new Promise((resolve) => {
        MetadataStorage.instance.actionQueue.add(async () => {
          const { width, height, type } = sizeOf(buffer);

          resolve(
            await channel.sendMedia(2, {
              name: "picture",
              extname: type?.toLowerCase() || "jpg",
              file: buffer,
              height: height || 500,
              width: width || 500,
            })
          );
        });
      });
    };

    const express = async (data: any) => {
      return channel.searchExpress(data);
    };

    const sendVideo = async (buffer: Buffer) => {
      return new Promise((resolve) => {
        MetadataStorage.instance.actionQueue.add(async () => {
          resolve(
            await channel.sendMedia(3, {
              name: "video",
              file: buffer,
              width: 500,
              height: 500,
              extname: "mp4",
            })
          );
        });
      });
    };

    const sendMultiPhoto = async (buffers: Buffer[]) => {
      return new Promise((resolve) => {
        MetadataStorage.instance.actionQueue.add(async () => {
          resolve(
            await channel.sendMultiMedia(
              27,
              buffers.map((buffer) => {
                const { width, height, type } = sizeOf(buffer);

                return {
                  name: "picture",
                  file: buffer,
                  width: width || 500,
                  height: height || 500,
                  extname: type?.toLowerCase() || "png",
                };
              })
            )
          );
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

    const match = this.option.type == "match" ? (this.option.keyword as RegExp).exec(data.text) : null;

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
      channelName: channel.getDisplayName(),
      attachment: data.attachment(),
      session,
      send,
      sendLong,
      sendMedia,
      sendVideo,
      sendPhoto,
      sendMultiPhoto,
      getReplyLog,
      getReaders,
      getUsers,
      react,
      share,
      express,
    };
  }
}
