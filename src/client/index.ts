import {
  AllConfig,
  ChannelSession,
  DefaultConfiguration,
  Oauth2LoginForm,
  ProcessResponse,
  TalkClient,
} from "@snail-1205/android-loco";
import { MetadataStorage } from "../logic";
import _ from "lodash";
import axios from "axios";
import { UpdateStatusMessageResponse } from "@snail-1205/android-loco/dist/account/profile";
import { ApiClientX } from "./apiClient";
import { schedule } from "node-cron";
import { constructScheduleParams } from "./struct";

type TalkClientXConfig = {
  silent?: boolean;
  clientConfig?: Partial<AllConfig>;
};

export * from "./apiClient";
export * from "./struct";
export class TalkClientX {
  constructor(config: TalkClientXConfig) {
    this._client = TalkClient.create({ ...DefaultConfiguration, ...config });
    this._silent = config.silent ??= true;
  }

  private _client: TalkClient;
  private _silent: boolean;
  private _loginForm: Oauth2LoginForm | undefined;

  private _apiClient: ApiClientX | undefined;
  get apiClient() {
    if (this._apiClient) return this._apiClient;
    throw new Error("access apiClient before build it");
  }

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

  async login(loginForm: Oauth2LoginForm) {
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
        result: res.result,
      };
    }
    return {
      success: false,
      status: res.status,
    };
  }

  get channelList() {
    return this._client.channelList;
  }

  addAdmin(userId: string) {
    this.instance.admins.add(userId);
  }

  async changeNickname(nickname: string): ProcessResponse<UpdateStatusMessageResponse> {
    const resp = await this.apiClient.service.profile.updateNickname(nickname);
    if (resp.success) return resp;
    throw new Error(`change nickname failed with status#${resp.status}`);
  }
  async changeProfilePicture(url: string) {
    const picRes = await axios.get(url, {
      responseType: "stream",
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
        result: response.result,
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
            session: this._client.session,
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
            session: this._client.session,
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
            const job = schedule(structure.schedule, loopChannels, { timezone: "Asia/Seoul" });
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
