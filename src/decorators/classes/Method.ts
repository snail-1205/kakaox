import { ChannelSession, Chat, TalkChatData } from "@snail-1205/android-loco";
import { MetadataStorage, fromSecondString } from "../../logic";
import { Awaitable, Interaction } from "../../types";
import { KKatalk } from "./KKatalk";

/**
 * @category Decorator
 */
export abstract class Method {
  protected _katalk!: KKatalk;
  guards: ((...params: any) => Awaitable<boolean>)[] = [];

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
      for (const guard of this.guards) {
        if (!(await guard(await this.parseParams(...params)))) break;
      }
    };
  }

  abstract parseParams(...params: unknown[]): Awaitable<any>;
}
