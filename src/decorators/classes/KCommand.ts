import { ChannelSession, Chat, KakaoTalkEvent, TalkChatData } from "@snail-1205/android-loco";
import { Method } from "./Method.js";
import { CommandOptions } from "../../types/common.js";
import { MetadataStorage, fromSecondString } from "../../logic/index.js";

/**
 * @category Decorator
 */
export class KCommand extends Method {
  protected constructor(data: CommandOptions) {
    super();
  }

  static create(data: CommandOptions): KCommand {
    return new KCommand(data);
  }

  async parseParams(data: TalkChatData, channel: ChannelSession) {
    const user = (await channel.getAllUserInfo()).find((v) => v.userId.eq(data.userId));

    const send = async (chat: Chat | string) => {
      MetadataStorage.instance.actionQueue.add(() => {
        channel.sendChat(chat);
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

    return {
      second: fromSecondString(data.text),
      text: data.text,
      type: data.chat.type,
      userId: data.userId.toString(),
      nickname: user?.nickName || "no name",
      logId: data.logId.toString(),
      sendAt: data.sendAt,
      attachment: data.attachment(),
      send,
      sendMedia,
    };
  }
}
