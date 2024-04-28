import {
    AllConfig,
    ChannelSession,
    DefaultConfiguration,
    Long,
    Oauth2Form,
    ProcessResponse,
    TalkClient,
    UpdateStatusMessageResponse
} from "@snail-1205/kakao-easy";
import { MetadataStorage } from "../logic";
import _ from "lodash";
import axios from "axios";
import { ApiClientX } from "./api-client";
import { schedule } from "node-cron";
import { constructScheduleParams } from "./struct";
import { NormalChannelWrapper, OpenChannelWrapper } from "../utilities";
import { ChannelGuardOption, UserGuardOption } from "../types";

type TalkClientXConfig = {
    silent?: boolean;
    clientConfig?: Partial<AllConfig>;
};

export class TalkClientX {
    constructor(config: TalkClientXConfig) {
        this._client = TalkClient.create({ ...DefaultConfiguration, ...config });
        this._silent = config.silent ??= true;
    }

    private _client: TalkClient;
    private _silent: boolean;

    private _apiClient: ApiClientX | undefined;
    get apiClient() {
        if (this._apiClient) return this._apiClient;
        throw new Error("access apiClient before build it");
    }

    get session() {
        return this._client.session;
    }

    private _loginForm: Oauth2Form | undefined;
    private get loginForm() {
        if (this._loginForm) return this._loginForm;
        throw new Error("load loginForm before init");
    }

    get sessionInfo() {
        return `${this.loginForm.accessToken}-${this.loginForm.deviceId}`;
    }

    private get instance(): MetadataStorage {
        return MetadataStorage.instance;
    }

    async login(loginForm: Oauth2Form) {
        this._loginForm = loginForm;
        this._apiClient = ApiClientX.create(loginForm);
        const res = await this._client.login(loginForm);
        if (res.success) {
            if (!this._silent) {
                console.log(`${res.result.userId} >> connected kakaotalk with code#${res.status}`);
            }
            this.build();
            return {
                success: true,
                status: res.status,
                result: res.result
            };
        }
        return {
            success: false,
            status: res.status
        };
    }

    get channelList() {
        return this._client.channelList;
    }

    getNormalChannel(channelId: string) {
        const normalChannel = this._client.channelList.normal.get(Long.fromString(channelId));
        if (normalChannel) {
            return new NormalChannelWrapper(normalChannel, this.apiClient);
        }
    }

    getOpenChannel(channelId: string) {
        const openChannel = this._client.channelList.open.get(Long.fromString(channelId));
        if (openChannel) {
            return new OpenChannelWrapper(openChannel, this.apiClient);
        }
    }

    addAdmin(userId: string) {
        this.instance.admins.add(userId);
    }

    getCommands() {
        const map = new Map<
            string,
            {
                channelOption?: ChannelGuardOption;
                userOption?: UserGuardOption;
                description?: string;
                commands: {
                    command: string[];
                    description: string;
                }[];
            }
        >();

        for (const root of this.instance.roots.values()) {
            const array = this.instance.nodes
                .filter((v) => v.description && v.command && v.name == root.name)
                .map((v) => {
                    return {
                        command: v
                            .command!.keywords.map((k) => {
                                const prefixArray = v.command!.prefixes.length == 0 ? [""] : v.command!.prefixes;
                                return prefixArray.map((p) => `${p}${k}`);
                            })
                            .flat(),
                        description: v.description!
                    };
                });
            if (array.length !== 0)
                map.set(root.name, {
                    commands: array,
                    description: root.description,
                    channelOption: root.channelOption,
                    userOption: root.userOption
                });
        }

        return map;
    }

    async changeNickname(nickname: string): ProcessResponse<UpdateStatusMessageResponse> {
        const resp = await this.apiClient.service.profile.updateNickname(nickname);
        if (resp.success) return resp;
        throw new Error(`change nickname failed with status#${resp.status}`);
    }

    async changeProfilePicture(url: string) {
        const picRes = await axios.get(url, {
            responseType: "stream"
        });

        const res = await this.apiClient.attachment.uploadProfileImage(picRes.data);
        if (res.success) {
            const resp = await this.apiClient.service.profile.updateProfileImage(res.result.path);
            if (resp.success) return resp.result;
            throw new Error(`change profile picture failed with status${resp.status}`);
        }
        throw new Error(`upload image failed failed with status${res.status}`);
    }

    async refreshToken() {
        const response = await this.apiClient.auth.account.refreshAccessToken();
        if (response.success) {
            return {
                success: response.success,
                status: response.status,
                result: response.result
            };
        }
        throw new Error(`refresh kakao token failed with status#${response.status}`);
    }

    private build() {
        this.instance.build();
        for (const [event, fns] of this.instance.events) {
            this._client.on(event, (...params: any[]) => {
                fns.forEach((fn) => {
                    fn(...params, {
                        api: this.apiClient,
                        session: this._client.session
                    });
                });
            });
        }
        this.buildSchedule();
    }

    private buildSchedule() {
        for (const { structure, channelIds, descriptor } of this.instance.schedule) {
            const load = async (channel: ChannelSession) => {
                descriptor(
                    await constructScheduleParams(this._client, channel, {
                        api: this.apiClient,
                        session: this._client.session
                    })
                );
            };

            const loopChannels = async () => {
                for (const channel of this._client.channelList
                    .all()
                    .filter((v) => channelIds.includes(v.channelId.toString()))) {
                    load(channel);
                }
            };

            switch (structure.type) {
                case "callback":
                    {
                        const callback = structure.callback;
                        if (!callback) return;
                        (async () => {
                            while (1) {
                                await new Promise((res) => setTimeout(res, callback()));
                                await loopChannels();
                            }
                        })();
                    }
                    break;
                case "schedule":
                    {
                        if (!structure.schedule) return;
                        const job = schedule(structure.schedule, loopChannels, {
                            timezone: "Asia/Seoul",
                            runOnInit: structure.startNow
                        });
                        job.start();
                    }
                    break;
                case "random": {
                    const callback = structure.callback;
                    if (!callback) return;

                    for (const channel of this._client.channelList
                        .all()
                        .filter((v) => channelIds.includes(v.channelId.toString()))) {
                        (async () => {
                            while (true) {
                                await new Promise((res) => setTimeout(res, callback()));
                                load(channel);
                            }
                        })();
                    }
                    break;
                }

                default:
                    break;
            }
        }
    }
}
