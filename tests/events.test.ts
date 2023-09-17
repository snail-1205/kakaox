import { timer } from "@snail-1205/android-loco/dist/util";
import { Guard, Long, Random, Schedule, TalkClientX } from "../src";
import { Command, Katalk } from "../src";
import { Interaction, ScheduleProps } from "../src/types";
import { readFileSync } from "fs";

const client = new TalkClientX({ silent: false });

@Katalk({ prefixes: ["-"], channelOption: { channels: ["382970011368461"], includes: true } })
class DefaultCommand {
  @Command({
    keyword: "photo",
  })
  async onMessage(interaction: Interaction) {
    interaction.sendPhoto(readFileSync("./tests/dakio.jpg"));
  }

  @Command({
    keyword: "video",
  })
  async video(interaction: Interaction) {
    interaction.sendVideo(readFileSync("./tests/dudu.mp4"));
  }

  @Command({
    keyword: "sh123132ao",
    type: "start",
  })
  async asdfsd(interaction: Interaction) {
    interaction.send("nihao");
  }

  // @Guard(Random(0.5))
  // @Command({ type: "always" })
  // async always(interaction: Interaction) {
  //   interaction.send("nihao");
  // }
}

// const pointerArr = ["382970011368461"];

// @Katalk({ channelIds: pointerArr })
// class OnCommand {
//   @Schedule({
//     type: "random",
//     callback: () => 1000,
//   })
//   schedule({ send, channelName }: ScheduleProps) {
//     console.log(channelName);
//     pointerArr.push("327706252444765");
//   }
// }

describe("Create On event", () => {
  it("check on event in metadatastorage", async () => {
    await client.login({
      userId: Long.fromNumber(405775217),
      deviceId: "dcbdc4013032c37a091512cb09bb3fe4ff56f7788227025d193d02c98ab6e764",
      mccmnc: "40480",
      accessToken: "93cd6d79eae04dd2bfff8d447aec9fc700000016946824579590011O1pYqPZAnN",
      refreshToken: "97fb376f1a314b7282de238ef182a7fa00000016946824579590011QfINi-EHvEyuodHWU",
    });

    await timer(10000000);
  }, 10000000);
});
