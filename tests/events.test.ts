import { timer } from "@snail-1205/android-loco/dist/util";
import {
  Admin,
  AuthApiClient,
  Debounce,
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
  userId: Long.fromNumber(405775217),
  deviceId: "dcbdc4013032c37a091512cb09bb3fe4ff56f7788227025d193d02c98ab6e764",
  mccmnc: "40480",
  accessToken: "93cd6d79eae04dd2bfff8d447aec9fc700000016946824579590011O1pYqPZAnN",
  refreshToken: "97fb376f1a314b7282de238ef182a7fa00000016946824579590011QfINi-EHvEyuodHWU",
};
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

  @Guard(Debounce(500))
  @Command({
    keyword: "debounce",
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

@Katalk({ prefixes: "-" })
export class UtilitiesCommand {
  @Command({ type: "start", keyword: "ev " })
  async evalaute({ second, send }: Interaction) {
    const evalValue = eval(second);
    send(String(evalValue));
  }

  @Command({ type: "hear", keyword: "log" })
  async log({ getReplyLog, send }: Interaction) {
    send(JSON.stringify(await getReplyLog(), null, 2));
  }

  @Command({ type: "hear", keyword: "room" })
  async room({ getUsers, sendLong, channelId }: Interaction) {
    let txt = "";
    for (const member of await getUsers()) {
      txt += `${member.nickName} - ${member.userId}\n`;
    }
    sendLong(`channelId : ${channelId}\n\n`, txt);
  }

  @Command({ type: "hear", keyword: "이보확인" })
  async userguard({ send, session }: Interaction) {
    const joinInfoRes = await session.request("JOININFO", {
      lu: "https://open.kakao.com/o/gW32n9Cb",
      ref: "EW",
    });
    send(JSON.stringify(joinInfoRes, null, 2));
  }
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
    await client.login(loginForm);
    client.addAdmin("400970980");

    await timer(10000000);
  }, 10000000);
});
