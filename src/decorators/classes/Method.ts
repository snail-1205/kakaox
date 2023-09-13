import { ChannelSession, Chat, TalkChatData } from "@snail-1205/android-loco";
import { MetadataStorage, fromSecondString } from "../../logic";
import { Awaitable, Interaction } from "../../types";
import { KKatalk } from "./KKatalk";

export interface Decorator {
  key: string;
  name: string;
}

/**
 * @category Decorator
 */
export abstract class Method {
  protected _katalk!: KKatalk;
  executors: ((...params: any) => Awaitable<boolean>)[] = [];

  get katalk(): KKatalk {
    return this._katalk;
  }
  set katalk(value: KKatalk) {
    this._katalk = value;
  }

  get execute() {
    return (...params: unknown[]): Awaitable<unknown> => {
      return this.getFunction()(...params);
    };
  }

  getFunction() {
    return async (...params: unknown[]) => {
      for (const exec of this.executors) {
        if (!(await exec(await this.parseParams(...params)))) break;
      }
    };
  }

  abstract parseParams(...params: unknown[]): Awaitable<any>;
}
