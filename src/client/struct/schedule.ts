import { Chat, MediaForm, TalkClient, TalkNormalChannel } from "@snail-1205/android-loco";
import { ClientProps, ScheduleProps } from "../../types";
import { MetadataStorage } from "../../logic";
import sizeOf from "image-size";

export async function constructScheduleParams(
  client: TalkClient,
  channel: TalkNormalChannel,
  { api }: ClientProps
): Promise<ScheduleProps> {
  const send = async (chat: Chat | string) => {
    MetadataStorage.instance.actionQueue.add(async () => {
      channel.sendChat(chat);
    });
  };

  const sendLong = async (title: string, data: string) => {
    const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
    if (res.success) {
      MetadataStorage.instance.actionQueue.add(async () => {
        await channel.sendChat({
          text: title,
          attachment: { path: res.result.path, sd: true },
        } as any);
      });
    }
  };

  const sendMedia = async (type: number, form: MediaForm) => {
    MetadataStorage.instance.actionQueue.add(() => {
      channel.sendMedia(type, form);
    });
  };

  const sendPhoto = async (buffer: Buffer) => {
    const { width, height, type } = sizeOf(buffer);

    MetadataStorage.instance.actionQueue.add(async () => {
      await channel.sendMedia(2, {
        name: "picture",
        extname: type?.toLowerCase() || "jpg",
        file: buffer,
        height: height || 500,
        width: width || 500,
      });
    });
  };

  const sendVideo = async (buffer: Buffer) => {
    MetadataStorage.instance.actionQueue.add(() => {
      channel.sendMedia(3, {
        name: "video",
        file: buffer,
        width: 500,
        height: 500,
        extname: "mp4",
      });
    });
  };

  const sendMultiPhoto = async (buffers: Buffer[]) => {
    MetadataStorage.instance.actionQueue.add(async () => {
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
      );
    });
  };

  return {
    send,
    sendLong,
    sendMedia,
    sendPhoto,
    sendVideo,
    sendMultiPhoto,
    channelId: channel.channelId.toString(),
    channelName: channel.getDisplayName(),
  };
}
