import { timer } from "@snail-1205/android-loco/dist/util";
import {
  AuthApiClient,
  Guard,
  Long,
  Oauth2Form,
  Oauth2LoginForm,
  Random,
  Schedule,
  TalkClientX,
} from "../src";
import { Command, Katalk } from "../src";
import { Interaction } from "../src/types";
import { readFileSync } from "fs";

const loginForm: Oauth2LoginForm = {
  userId: Long.fromNumber(405480225),
  deviceId: "2d6efb44c10f2fc8a37c898152772c9c7e82a092be4ce6f48cbfda2caec6d138",
  mccmnc: "40480",
  accessToken: "634733cbe4ae4922b8728deb400f04240000001694940886985001102PSzUiqr0",
  refreshToken: "2719ddb46c21465c8b594b8cf12e024000000016949408869850011Xl9bpNj00itFjwsHg",
};
const client = new TalkClientX({ silent: false });

@Katalk({ prefixes: ["-"], channelOption: { channels: ["382970011368461"], includes: true } })
class DefaultCommand {
  @Command({
    keyword: "photo",
  })
  async onMessage(interaction: Interaction) {
    console.log(interaction);
    interaction.sendPhoto(readFileSync("./tests/dakio.jpg"));
  }

  @Command({
    keyword: "video",
  })
  async video(interaction: Interaction) {
    interaction.sendVideo(readFileSync("./tests/dudu.mp4"));
  }

  @Command({
    keyword: "작동",
    type: "start",
  })
  async asdfsd(interaction: Interaction) {
    interaction.send("작동중..");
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
    const auth = AuthApiClient.create(loginForm);
    // console.log(JSON.stringify(await auth.account.refreshAccessToken(), null, 2));
    console.log(await client.login(loginForm));

    await timer(10000000);
  }, 10000000);
});
