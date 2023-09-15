import {
  AllConfig,
  AttachmentApiService,
  AuthApiClient,
  ChannelSession,
  DefaultConfiguration,
  Oauth2LoginForm,
  ServiceApiClient,
  TalkClient,
} from "@snail-1205/android-loco";
import { MetadataStorage } from "./logic";
import _ from "lodash";
import axios from "axios";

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
  private _attachment: AttachmentApiService | undefined;
  private _auth: AuthApiClient | undefined;
  private _service: ServiceApiClient | undefined;
  private _loginForm: Oauth2LoginForm | undefined;

  private get attachment() {
    if (this._attachment) return this._attachment;
    throw new Error("load attachment before login");
  }
  private get auth() {
    if (this._auth) return this._auth;
    throw new Error("load auth before login");
  }
  private get service() {
    if (this._service) return this._service;
    throw new Error("load service before login");
  }

  private get loginForm() {
    if (this._loginForm) return this._loginForm;
    throw new Error("load loginForm before init");
  }

  get sessionInfo() {
    return `${this.loginForm.accessToken}-${this.loginForm.androidId}`;
  }

  get instance(): MetadataStorage {
    return MetadataStorage.instance;
  }

  async login(loginForm: Oauth2LoginForm) {
    this._loginForm = loginForm;
    this.buildApi(loginForm);
    const res = await this._client.login(loginForm);
    if (res.success) {
      if (!this._silent) {
        console.log(`${res.result.userId} >> connected kakaotalk with code#${res.status}`);
      }
      await this.build();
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

  async changeNickname(nickname: string) {
    //Todo 잘못된 타입 교정
    console.log(this.service.profile.updateNickname(nickname) as any);
    return;
  }
  async changeProfilePicture(url: string) {
    const picRes = await axios.get(url, {
      responseType: "stream",
    });

    const res = await this.attachment.uploadProfileImage(picRes.data);
    console.log(res);
    if (res.success) {
      return (await this.service.profile.updateProfileImage(res.result.path)) as any;
    }
  }

  async refreshToken() {
    const response = await this.auth.account.refreshAccessToken();
    if (response.success) {
      return {
        success: response.success,
        status: response.status,
        result: response.result,
      };
    }
    throw new Error(`refresh kakao token failed with status#${response.status}`);
  }

  buildApi(loginForm: Oauth2LoginForm) {
    this._attachment = AttachmentApiService.create(loginForm);
    this._auth = AuthApiClient.create(loginForm);
    this._service = ServiceApiClient.create(loginForm);
  }

  async build() {
    await this.instance.build();
    for (const [event, fns] of this.instance.events) {
      this._client.on(event, (...params: any[]) => {
        fns.forEach((fn) => {
          fn(...params, {
            attachment: this._attachment,
            sessionInfo: this.sessionInfo,
            service: this.service,
          });
        });
      });
    }
  }
}
