import { Chat, TalkClient, TalkNormalChannel } from "@snail-1205/android-loco";
import { ScheduleProps, ScheduleStructure } from "../../types";
import { MetadataStorage } from "../../logic";

export async function constructScheduleParams(
  client: TalkClient,
  channelIds: string[]
): Promise<ScheduleProps> {
  const channels: TalkNormalChannel[] = [];
  for (const channel of client.channelList.normal.all()) {
    if (channelIds.includes(channel.channelId.toString())) channels.push(channel);
  }

  console.log(channels);
  const send = async (chat: Chat | string) => {
    for (const channel of channels) {
      MetadataStorage.instance.actionQueue.add(async () => {
        channel.sendChat(chat);
      });
    }
  };
  return { send };
}
