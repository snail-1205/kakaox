import { TalkOpenChannel } from "@snail-1205/kakao-easy";
import { ApiClientX } from "../../../client";
import { CommonChannelWrapper } from "./common";

export class OpenChannelWrapper extends CommonChannelWrapper {
    constructor(private channel: TalkOpenChannel, api: ApiClientX) {
        super(channel, api);
    }

    private get linkId() {
        return this.channel.info.li.toString();
    }

    async share(postId: string) {
        await this._api.moim.share(postId, this.linkId);
    }

    //TODO
    async getPosts() {
        return this._api.moim.getPosts(this.channel.channelId.toString(), this.linkId) as any;
    }

    async getPost(postId: string) {
        return this._api.moim.getPost(postId, this.linkId) as any;
    }
}
