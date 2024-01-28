import {
    AuthApiClient,
    Debounce,
    Description,
    Guard,
    Long,
    MetadataStorage,
    NumberParam,
    Oauth2Form,
    OpenProfileType,
    OpenUserPerm,
    PermGuard,
    TalkClientX
} from "../src";
import { Command, Katalk } from "../src";
import { AsyncThrottledQueue } from "../src/logic/queue";
import { Interaction } from "../src/types";
import { readFileSync } from "fs";

const loginForm: Oauth2Form = {
    userId: Long.fromNumber(1),
    deviceId: "dcbdc4013032c37a091512cb09bb3fe4ff56f7788227025d193d02c98ab6e764",
    mccmnc: "40480",
    accessToken: "59784fa6566846869f0c6dd941cdcf4b00000017052210485310011xlQjQnVLWy",
    refreshToken: "42955e21c8c74c19b810d751d7bb6c5700000017052210485310011rcVurLjmNtCQ_ckSY"
};
const client = new TalkClientX({ silent: false });

const queue = new AsyncThrottledQueue(1000);

@Katalk({
    prefixes: ["-"],
    channelOption: { channels: ["382970011368461"], includes: true },
    userOption: { userIds: ["400970980"], includes: false }
})
class DefaultCommand {
    @Command({ type: "always" })
    async logging({ text }: Interaction) {
        console.log(text);
    }

    @Command({
        keyword: "반복",
        type: "start"
    })
    async 반복(interaction: Interaction, @NumberParam({ default: 3 }) num: number) {
        for (let a = 0; a < num; a++) {
            interaction.send(num.toString());
        }
    }

    @Command({
        keyword: "photo",
        type: "start"
    })
    async onMessage(interaction: Interaction) {
        interaction.sendPhoto(readFileSync("./tests/dakio.jpg"));
    }

    @Command({
        keyword: "video"
    })
    async video(interaction: Interaction) {
        interaction.sendVideo(readFileSync("./tests/dudu.mp4"));
    }

    @Guard(Debounce(500))
    @Command({
        keyword: "debounce",
        type: "start"
    })
    async asdfsd(interaction: Interaction) {
        console.log(interaction.attachment);
        console.log(await interaction.send("작동중.."));
    }

    // @Guard(Random(0.5))
    // @Command({ type: "always" })
    // async always(interaction: Interaction) {
    //   interaction.send("nihao");
    // }
}

@Katalk({ prefixes: "-" })
export class UtilitiesCommand {
    @Command({ type: "start", keyword: "test" })
    async test({ second, send }: Interaction) {
        send(String("test"));
        send(String("test"));
        send(String("test"));
        send(String("test"));
    }
    @Command({ type: "start", keyword: "test2" })
    async test2({ second, send }: Interaction) {
        MetadataStorage.instance.actionQueue.add(async () => {
            await new Promise((res) => setTimeout(res, 5000));
            send("test");
        });
    }
    @Command({ type: "start", keyword: "ev " })
    async evalaute({ second, send }: Interaction) {
        const evalValue = eval(second);
        send(String(evalValue));
    }

    @Command({ type: "hear", keyword: "log" })
    async log({ getReplyLog, send }: Interaction) {
        send(JSON.stringify(await getReplyLog(), null, 2));
    }

    @Command({ type: "hear", keyword: "!입장" })
    async join({ getReplyLog, send }: Interaction) {
        const res = await client.channelList.open.joinChannel("https://open.kakao.com/o/guecDsEf", {
            ptp: OpenProfileType.KAKAO_ANON,
            nn: "nihao"
        });
        send(JSON.stringify(res, null, 2));
    }

    @Guard(PermGuard({ perms: [OpenUserPerm.NONE] }))
    @Command({ type: "hear", keyword: "room" })
    async room({ getUsers, sendLong, channelId }: Interaction) {
        let txt = "";
        for (const member of await getUsers()) {
            txt += `${member.nickName} - ${member.userId}\n`;
        }
        sendLong(`channelId : ${channelId}\n\n`, txt);
    }

    @Description("이보를 확인합니다")
    @Command({ type: "hear", keyword: "이보확인" })
    async userguard({ send, session }: Interaction) {
        const joinInfoRes = await session.request("JOININFO", {
            lu: "https://open.kakao.com/o/gW32n9Cb",
            ref: "EW"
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
        console.log(await client.login(loginForm));
        // console.log(await auth.account.refreshAccessToken());
        client.addAdmin("400970980");

        await new Promise((res) => setTimeout(res, 10000000));
    }, 10000000);
});
