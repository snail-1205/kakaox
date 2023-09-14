import { Awaitable, DefaultFunction } from "../../types";
import { KKatalk } from "./KKatalk";

export interface Decorator {
  key: string;
  name: string;
}

export interface Root {
  name: string;
}

/**
 * @category Decorator
 */
export abstract class Method {
  protected _katalk!: KKatalk;
  predicator: (...params: any) => Awaitable<boolean> = () => true;

  constructor(public mainFn: DefaultFunction) {}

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
      if (!(await this.predicator(await this.parseParams(...params)))) return;
      await this.mainFn(await this.parseParams(...params));
    };
  }

  abstract parseParams(...params: unknown[]): Awaitable<any>;
}
