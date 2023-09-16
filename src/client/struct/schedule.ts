import { Chat, TalkClient, TalkNormalChannel } from "@snail-1205/android-loco";
import { ClientProps, ScheduleProps } from "../../types";
import { MetadataStorage } from "../../logic";
import { MediaForm } from "@snail-1205/android-loco/dist/media";
import sizeOf from "image-size";

export async function constructScheduleParams(
  client: TalkClient,
  channelIds: string[],
  { api }: ClientProps
): Promise<ScheduleProps> {
  const channels: TalkNormalChannel[] = [];
  for (const channel of client.channelList.normal.all()) {
    if (channelIds.includes(channel.channelId.toString())) channels.push(channel);
  }

  const send = async (chat: Chat | string) => {
    for (const channel of channels) {
      MetadataStorage.instance.actionQueue.add(async () => {
        channel.sendChat(chat);
      });
    }
  };

  const sendLong = async (title: string, data: string) => {
    const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
    if (res.success) {
      for (const channel of channels) {
        MetadataStorage.instance.actionQueue.add(async () => {
          await channel.sendChat({
            text: title,
            attachment: { path: res.result.path, sd: true },
          } as any);
        });
      }
    }
  };

  const sendMedia = async (type: number, form: MediaForm) => {
    for (const channel of channels) {
      MetadataStorage.instance.actionQueue.add(() => {
        channel.sendMedia(type, form);
      });
    }
  };

  const sendPhoto = async (buffer: Buffer) => {
    const { width, height, type } = sizeOf(buffer);

    for (const channel of channels) {
      MetadataStorage.instance.actionQueue.add(async () => {
        await channel.sendMedia(2, {
          name: "picture",
          extname: type?.toLowerCase() || "jpg",
          file: buffer,
          height: height || 500,
          width: width || 500,
        });
      });
    }
  };

  const sendVideo = async (buffer: Buffer) => {
    for (const channel of channels) {
      MetadataStorage.instance.actionQueue.add(() => {
        channel.sendMedia(3, {
          name: "video",
          file: buffer,
          width: 500,
          height: 500,
          extname: "mp4",
        });
      });
    }
  };

  const sendMultiPhoto = async (buffers: Buffer[]) => {
    for (const channel of channels) {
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
    }
  };

  const channelNames = channels.map((v) => v.getDisplayName());

  return {
    send,
    sendLong,
    sendMedia,
    sendPhoto,
    sendVideo,
    sendMultiPhoto,
    channelIds,
    channelNames,
  };
}
