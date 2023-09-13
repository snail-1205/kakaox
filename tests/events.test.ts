import { timer } from "@snail-1205/android-loco/dist/util";
import { ChannelGuard, ChannelSession, Guard, Long, TalkChatData } from "../src";
import { TalkClientX } from "../src/Client";
import { Command, Katalk } from "../src";
import { GuardFunction, Interaction } from "../src/types";

const client = new TalkClientX({ silent: false });

const guard: GuardFunction = async ([data, channel]: [TalkChatData, ChannelSession], next) => {
  console.log(channel.channelId);
  await next();
};

@Katalk()
class DefaultCommand {
  @Command({
    keyword: "shao",
    type: "start",
  })
  async onMessage(interaction: Interaction) {
    client.changeNickname("shao");
    interaction.send("nihao");
  }

  @Command({
    keyword: "sh123132ao",
    type: "start",
  })
  async asdfsd(interaction: Interaction) {
    client.changeNickname("shao");
    interaction.send("nihao");
  }
}

describe("Create On event", () => {
  it("check on event in metadatastorage", async () => {
    await client.login({
      userId: Long.ONE,
      androidId: "dcbdc4013032c37a091512cb09bb3fe4ff56f7788227025d193d02c98ab6e764",
      mccmnc: "40480",
      accessToken: "749664159b8b4596af0ca3cbc70fe3ef00000016939946240110011Uf_tucy54W",
      refreshToken: "e68285195bcc42c7ac28ea48bfaf291b00000016939946240110011FWFMDM3kQEFqfXI-g",
    });

    await timer(10000000);
  }, 10000000);
});
