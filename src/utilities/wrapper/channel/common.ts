import {
    ChannelSession,
    Chat,
    ChatLog,
    Long,
    MediaForm,
    TalkNormalChannel,
    TalkOpenChannel
} from "@snail-1205/kakao-easy";
import sizeOf from "image-size";
import { ApiClientX } from "../../../client";
import { MetadataStorage } from "../../../logic";
import { MaybeArray } from "../../../types";
import _ from "lodash";

export class CommonChannelWrapper {
    constructor(protected _channel: ChannelSession, protected _api: ApiClientX) {}

    get channelType() {
        return (this._channel as TalkOpenChannel | TalkNormalChannel).info.type;
    }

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
                const response = await this._channel.sendChat(title + "\u200b".repeat(500) + data);
                if (response.success) resolve(response.result);
                // const res = await this._api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data) as any);
                // if (res.success) {
                //     resolve(
                //         await this._channel.sendChat({
                //             text: title,
                //             attachment: { path: res.result.path, sd: true }
                //         } as any)
                //     );
                // }
            });
        });
    }

    async sendMedia(type: number, form: MediaForm) {
        return new Promise<ChatLog>((resolve, reject) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const response = await this._channel.sendMedia(type, form);

                if (response.success) {
                    resolve(response.result);
                } else reject(`sendMedia failed with code#${response.status}`);
            });
        });
    }

    async sendPhoto(buffers: MaybeArray<Buffer>) {
        const arrayBuffers = Array.isArray(buffers) ? buffers : [buffers];

        const results: ChatLog[] = [];

        const bufferArray = _.chunk(arrayBuffers, 30);

        for (const shortArr of bufferArray) {
            if (shortArr.length > 1) {
                const result = await new Promise<ChatLog>((resolve, reject) => {
                    MetadataStorage.instance.actionQueue.add(async () => {
                        const response = await this._channel.sendMultiMedia(
                            27,
                            shortArr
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
                                .filter((v) => v !== undefined) as unknown as MediaForm[]
                        );
                        if (response.success) {
                            resolve(response.result);
                        } else reject(`sendPhoto failed with code#${response.status}`);
                    });
                });
                results.push(result);
            } else {
                const result = await new Promise<ChatLog>((resolve, reject) => {
                    MetadataStorage.instance.actionQueue.add(async () => {
                        const buf = shortArr[0];
                        if (!buf) return;
                        const { width, height, type } = sizeOf(buf);

                        const response = await this._channel.sendMedia(2, {
                            name: "picture",
                            file: new Uint8Array(buf),
                            width: width || 500,
                            height: height || 500,
                            extname: type?.toLowerCase() || "png"
                        });

                        if (response.success) {
                            resolve(response.result);
                        } else reject(`sendPhoto failed with code#${response.status}`);
                    });
                });

                results.push(result);
            }

            await new Promise((res) => setTimeout(res, 500));
        }

        return results;
    }

    async express(data: any) {
        return this._channel.searchExpress(data);
    }

    async sendVideo(buffer: Buffer) {
        return new Promise<ChatLog>((resolve, reject) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const response = await this._channel.sendMedia(3, {
                    name: "video",
                    file: Uint8Array.from(buffer),
                    width: 500,
                    height: 500,
                    extname: "mp4"
                });
                if (response.success) {
                    resolve(response.result);
                } else reject(`sendVideo failed with code#${response.status}`);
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
        await this._api.service.react.reactMessage(
            this._channel.channelId.toString(),
            logId,
            type,
            this._channel instanceof TalkOpenChannel ? this._channel.info.li.toString() : undefined
        );
    }
}
