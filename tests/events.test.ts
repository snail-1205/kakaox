import { timer } from "@snail-1205/android-loco/dist/util";
import { Guard, LockGuard, Long, NotCommand, On, Schedule, TalkClientX } from "../src";
import { Command, Katalk } from "../src";
import { Interaction, ScheduleProps } from "../src/types";

const client = new TalkClientX({ silent: false });

@Katalk({ prefixes: ["-"] })
class DefaultCommand {
  @Command({
    keyword: "shao",
  })
  async onMessage(interaction: Interaction) {
    interaction.sendLong("nihao", "bjoi");
  }

  @Command({
    keyword: "sh123132ao",
    type: "start",
  })
  async asdfsd(interaction: Interaction) {
    interaction.send("nihao");
  }
}

@Katalk()
class ReplyCommand {
  @Guard(LockGuard())
  @Command({
    keyword: "bojji",
  })
  async reply(interaction: Interaction) {
    interaction.send("shao");
    await timer(10000);
  }
}

// @Katalk({ channelIds: ["327706252444765"] })
// class OnCommand {
//   @Schedule({
//     schedule: "*/5 * * * * *",
//   })
//   schedule({ send }: ScheduleProps) {
//     send("ㅗㅗㅗㅗㅗㅗㅗㅗㅗㅗㅗ");
//   }
// }

describe("Create On event", () => {
  it("check on event in metadatastorage", async () => {
    await client.login({
      userId: Long.ONE,
      deviceId: "dcbdc4013032c37a091512cb09bb3fe4ff56f7788227025d193d02c98ab6e764",
      mccmnc: "40480",
      accessToken: "93cd6d79eae04dd2bfff8d447aec9fc700000016946824579590011O1pYqPZAnN",
      refreshToken: "97fb376f1a314b7282de238ef182a7fa00000016946824579590011QfINi-EHvEyuodHWU",
    });

    await timer(10000000);
  }, 10000000);
});
