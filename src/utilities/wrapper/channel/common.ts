import { ChannelSession, Chat, Long, MediaForm } from "@snail-1205/kakao-easy";
import sizeOf from "image-size";
import { ApiClientX } from "../../../client";
import { MetadataStorage } from "../../../logic";

export class CommonChannelWrapper {
    constructor(protected _channel: ChannelSession, protected _api: ApiClientX) {}

    async send(chat: Chat | string | number) {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(await this._channel.sendChat(typeof chat == "number" ? chat.toString() : chat));
            });
        });
    }

    async deleteChat(logId: string) {
        return this._channel.deleteChat(Long.fromString(logId));
    }

    async sendLong(title: string, data: string) {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const res = await this._api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
                if (res.success) {
                    resolve(
                        await this._channel.sendChat({
                            text: title,
                            attachment: { path: res.result.path, sd: true }
                        } as any)
                    );
                }
            });
        });
    }

    async sendMedia(type: number, form: MediaForm) {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(await this._channel.sendMedia(type, form));
            });
        });
    }

    async sendPhoto(buffer: Buffer) {
        return new Promise((resolve, reject) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                try {
                    const { width, height, type } = sizeOf(buffer);

                    resolve(
                        await this._channel.sendMedia(2, {
                            name: "picture",
                            extname: type?.toLowerCase() || "jpg",
                            file: buffer,
                            height: height || 500,
                            width: width || 500
                        })
                    );
                } catch (error) {
                    reject(error);
                }
            });
        });
    }

    async express(data: any) {
        return this._channel.searchExpress(data);
    }

    async sendVideo(buffer: Buffer) {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(
                    await this._channel.sendMedia(3, {
                        name: "video",
                        file: buffer,
                        width: 500,
                        height: 500,
                        extname: "mp4"
                    })
                );
            });
        });
    }

    async sendMultiPhoto(buffers: Buffer[]) {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(
                    await this._channel.sendMultiMedia(
                        27,
                        buffers
                            .map((buffer) => {
                                try {
                                    const { width, height, type } = sizeOf(buffer);

                                    return {
                                        name: "picture",
                                        file: buffer,
                                        width: width || 500,
                                        height: height || 500,
                                        extname: type?.toLowerCase() || "png"
                                    };
                                } catch (error) {}
                            })
                            .filter((v) => v !== undefined) as MediaForm[]
                    )
                );
            });
        });
    }

    async getReplyLog(logId: Long) {
        const res = await this._channel.getChatListFrom(logId.subtract(1));
        return res[0];
    }

    async getReaders(logId: Long) {
        return this._channel.getReaders(logId);
    }

    getUser(userId: string) {
        return this._channel.getUserInfo(Long.fromString(userId));
    }

    getUsers() {
        return this._channel.getAllUserInfo();
    }

    //TODO : return시키기 시도
    async react(logId: string, type: number) {
        await this._api.service.react.reactMessage(this._channel.channelId.toString(), logId, type);
    }
}
