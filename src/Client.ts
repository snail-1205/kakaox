import {
  AllConfig,
  DefaultConfiguration,
  Oauth2LoginForm,
  TalkClient,
} from "@snail-1205/android-loco";
import { MetadataStorage } from "./logic";
import { KKatalk } from "./decorators";
import _ from "lodash";

type TalkClientXConfig = {
  silent?: boolean;
  clientConfig?: Partial<AllConfig>;
};

export class TalkClientX {
  private _client: TalkClient;
  private _silent: boolean;

  constructor(config: TalkClientXConfig) {
    this._client = TalkClient.create({ ...DefaultConfiguration, ...config });
    this._silent = config.silent ??= true;
  }

  static get katalks(): readonly KKatalk[] {
    return MetadataStorage.instance.katalks;
  }

  get instance(): MetadataStorage {
    return MetadataStorage.instance;
  }

  get katalks() {
    return TalkClientX.katalks;
  }

  async login(loginForm: Oauth2LoginForm) {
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
    throw new Error(`Connection failed with code#${res.status}`);
  }

  async build() {
    await this.instance.build();
    for (const [event, fns] of this.instance.events) {
      this._client.on(event, (...params: any[]) => {
        fns.forEach((fn) => {
          fn(...params);
        });
      });
    }
  }
}
