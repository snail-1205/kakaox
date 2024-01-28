import { ChannelSession, Chat, Long, MediaForm, TalkClient, TalkOpenChannel } from "@snail-1205/kakao-easy";
import { ClientProps, ScheduleProps } from "../../types";
import { MetadataStorage } from "../../logic";
import sizeOf from "image-size";

export async function constructScheduleParams(
    client: TalkClient,
    channel: ChannelSession,
    { api }: ClientProps
): Promise<ScheduleProps> {
    const linkId = channel instanceof TalkOpenChannel ? channel.info.li.toString() : undefined;

    const deleteChat = async (logId: string) => {
        return channel.deleteChat(new Long(logId));
    };

    const send = async (chat: Chat | string) => {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(await channel.sendChat(chat));
            });
        });
    };

    const sendLong = async (title: string, data: string) => {
        return new Promise(async (resolve) => {
            const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
            if (res.success) {
                MetadataStorage.instance.actionQueue.add(async () => {
                    resolve(
                        await channel.sendChat({
                            text: title,
                            attachment: { path: res.result.path, sd: true }
                        } as any)
                    );
                });
            }
        });
    };

    const sendMedia = async (type: number, form: MediaForm) => {
        return new Promise(async (resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(await channel.sendMedia(type, form));
            });
        });
    };

    const sendPhoto = async (buffer: Buffer) => {
        return new Promise(async (resolve) => {
            try {
                const { width, height, type } = sizeOf(buffer);

                MetadataStorage.instance.actionQueue.add(async () => {
                    resolve(
                        await channel.sendMedia(2, {
                            name: "picture",
                            extname: type?.toLowerCase() || "jpg",
                            file: buffer,
                            height: height || 500,
                            width: width || 500
                        })
                    );
                });
            } catch (error) {
                console.log(error);
            }
        });
    };

    const sendVideo = async (buffer: Buffer) => {
        return new Promise(async (resolve) => {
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

    const sendMultiPhoto = async (buffers: Buffer[]) => {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(
                    await channel.sendMultiMedia(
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
        sendMultiPhoto,
        getPosts,
        getPost
    };
}
