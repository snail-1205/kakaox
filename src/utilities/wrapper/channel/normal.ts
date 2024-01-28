import { TalkNormalChannel } from "@snail-1205/kakao-easy";
import { ApiClientX } from "../../../client";
import { CommonChannelWrapper } from "./common";

export class NormalChannelWrapper extends CommonChannelWrapper {
    constructor(private channel: TalkNormalChannel, api: ApiClientX) {
        super(channel, api);
    }

    async share(postId: string) {
        await this._api.moim.share(postId);
    }

    //TODO
    async getPosts() {
        return this._api.moim.getPosts(this.channel.channelId.toString()) as any;
    }

    async getPost(postId: string) {
        return this._api.moim.getPost(postId) as any;
    }
}
