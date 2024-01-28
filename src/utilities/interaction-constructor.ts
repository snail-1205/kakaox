import { TalkChatData, ChannelSession, Chat, MediaForm, Long, TalkOpenChannel } from "@snail-1205/kakao-easy";
import { ClientProps } from "../types";
import { MetadataStorage, fromSecondString } from "../logic";
import { KCommand } from "../decorators";
import sizeOf from "image-size";

export async function interactionConstructor(
    command: KCommand,
    data: TalkChatData,
    channel: ChannelSession,
    { api, session }: ClientProps
): Promise<any> {
    const user = channel.getAllUserInfo().find((v: any) => data.userId.eq(v));
    const linkId = channel instanceof TalkOpenChannel ? channel.info.li.toString() : undefined;

    const send = async (chat: Chat | string | number) => {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(await channel.sendChat(typeof chat == "number" ? chat.toString() : chat));
            });
        });
    };

    const deleteChat = async (logId: string) => {
        return channel.deleteChat(new Long(logId));
    };

    const sendLong = async (title: string, data: string) => {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                const res = await api.attachment.uploadMedia("image/jpeg", "long", Buffer.from(data));
                if (res.success) {
                    resolve(
                        await channel.sendChat({
                            text: title,
                            attachment: { path: res.result.path, sd: true }
                        } as any)
                    );
                }
            });
        });
    };

    const sendMedia = async (type: number, form: MediaForm) => {
        return new Promise((resolve) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                resolve(await channel.sendMedia(type, form));
            });
        });
    };

    const sendPhoto = async (buffer: Buffer) => {
        return new Promise((resolve, reject) => {
            MetadataStorage.instance.actionQueue.add(async () => {
                try {
                    const { width, height, type } = sizeOf(buffer);

                    resolve(
                        await channel.sendMedia(2, {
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
    };

    const express = async (data: any) => {
        return channel.searchExpress(data);
    };

    const sendVideo = async (buffer: Buffer) => {
        return new Promise((resolve) => {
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

    const getReplyLog = async () => {
        const logId = new Long((data.attachment() as any).src_logId.value);
        const res = await channel.getChatListFrom(logId.subtract(1));
        return res[0];
    };

    const getReaders = async (logId: Long) => {
        return channel.getReaders(logId);
    };

    const getUser = (userId: string) => {
        return channel.getUserInfo(Long.fromString(userId));
    };

    const getUsers = () => {
        return channel.getAllUserInfo();
    };

    const react = async (type: number, logId = data.logId) => {
        await api.service.react.reactMessage(channel.channelId.toString(), logId.toString(), type);
    };

    const share = async (linkId: string) => {
        return api.moim.share(linkId);
    };

    const getPosts = async () => {
        return api.moim.getPosts(channel.channelId.toString(), linkId);
    };

    const getPost = async (postId: string) => {
        return api.moim.getPost(postId, linkId);
    };

    const match = command.option.type == "match" ? (command.option.keyword as RegExp).exec(data.text) : null;

    return {
        second: fromSecondString(data.text),
        text: data?.text,
        match,
        type: data.chat?.type,
        userId: data.userId?.toString(),
        nickname: user?.nickName || "no name",
        logId: data.logId?.toString(),
        sendAt: data.sendAt,
        channelId: channel.channelId.toString(),
        channelName: channel.getDisplayName(),
        attachment: data.attachment(),
        session,
        deleteChat,
        send,
        sendLong,
        sendMedia,
        sendVideo,
        sendPhoto,
        sendMultiPhoto,
        getReplyLog,
        getReaders,
        getUser,
        getUsers,
        getPosts,
        getPost,
        react,
        share,
        express
    };
}
