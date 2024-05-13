import {
    ChannelSession,
    Chat,
    Long,
    MediaForm,
    TalkClient,
    TalkOpenChannel,
    UploadMediaRes,
    WriteRes
} from "@snail-1205/kakao-easy";
import { ClientProps, MaybeArray, ScheduleProps } from "../../types";
import { MetadataStorage } from "../../logic";
import sizeOf from "image-size";
import _ from "lodash";

export async function constructScheduleParams(
    client: TalkClient,
    channel: ChannelSession,
    { api }: ClientProps
): Promise<ScheduleProps> {
    const linkId = channel instanceof TalkOpenChannel ? channel.info.li.toString() : undefined;

    const send = async (chat: Chat | string | number) => {
        return new Promise<WriteRes>((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const response = await channel.sendChat(typeof chat == "number" ? chat.toString() : chat);
                if (response.success) resolve(response.result);
            });
        });
    };

    const deleteChat = async (logId: string) => {
        return channel.deleteChat(new Long(logId));
    };

    const sendLong = async (title: string, data: string) => {
        return new Promise<WriteRes>((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
                if (res.success) {
                    const chatResponse = await channel.sendChat({
                        text: title,
                        attachment: { path: res.result.path, sd: true }
                    });
                    if (chatResponse.success) resolve(chatResponse.result);
                }
            });
        });
    };

    const sendMedia = async (type: number, form: MediaForm) => {
        return new Promise<UploadMediaRes>((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const response = await channel.sendMedia(type, form);

                resolve(response);
            });
        });
    };

    const sendPhoto = async (buffers: MaybeArray<Buffer>) => {
        const arrayBuffers = Array.isArray(buffers) ? buffers : [buffers];

        const results: any[] = [];

        return new Promise(async (resolve) => {
            try {
                const bufferArray = _.chunk(arrayBuffers, 30);

                for (const shortArr of bufferArray) {
                    if (shortArr.length > 1) {
                        const result = await new Promise((res) => {
                            MetadataStorage.instance.actionQueue.add(async () => {
                                res(
                                    await channel.sendMultiMedia(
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
                                            .filter((v) => v !== undefined) as MediaForm[]
                                    )
                                );
                            });
                        });
                        results.push(result);
                    } else {
                        const result = await new Promise((res) => {
                            MetadataStorage.instance.actionQueue.add(async () => {
                                const buf = shortArr[0];
                                if (!buf) return;
                                const { width, height, type } = sizeOf(buf);

                                res(
                                    await channel.sendMedia(2, {
                                        name: "picture",
                                        file: buf,
                                        width: width || 500,
                                        height: height || 500,
                                        extname: type?.toLowerCase() || "png"
                                    })
                                );
                            });
                        });

                        results.push(result);
                    }
                    await new Promise((res) => setTimeout(res, 500));
                }

                resolve(results);
            } catch (error) {
                console.log(error);
            }
        });
    };

    const sendVideo = async (buffer: Buffer) => {
        return new Promise<UploadMediaRes>((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(
                    await channel.sendMedia(3, {
                        name: "video",
                        file: buffer,
                        width: 500,
                        height: 500,
                        extname: "mp4"
                    })
                );
            });
        });
    };

    const getPosts = async () => {
        return api.moim.getPosts(channel.channelId.toString(), linkId);
    };

    const getPost = async (postId: string) => {
        return api.moim.getPost(postId, linkId);
    };

    const getUser = (userId: string) => {
        return channel.getUserInfo(Long.fromString(userId));
    };

    const getUsers = () => {
        return channel.getAllUserInfo();
    };

    const share = async (linkId: string) => {
        return api.moim.share(linkId);
    };

    const express = async (data: any) => {
        return channel.searchExpress(data);
    };

    return {
        session: client.session,
        channelId: channel.channelId.toString(),
        channelName: channel.getDisplayName(),
        getUser,
        getUsers,
        share,
        express,
        deleteChat,
        send,
        sendLong,
        sendMedia,
        sendPhoto,
        sendVideo,
        getPosts,
        getPost
    };
}
