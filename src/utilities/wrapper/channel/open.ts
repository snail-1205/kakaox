import { Long, TalkOpenChannel } from "@snail-1205/kakao-easy";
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

    async hideChat(logId: string, type: number) {
        await this.channel.hideChat({ logId: Long.fromString(logId), type });
    }

    //TODO
    async getPosts(before?: string, type?: string) {
        return this._api.moim.getPosts(this.channel.channelId.toString(), this.linkId, before, type) as any;
    }

    async getPost(postId: string) {
        return this._api.moim.getPost(postId, this.linkId) as any;
    }
}
