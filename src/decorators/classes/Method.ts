import { Awaitable, DefaultFunction } from "../../types";

/**
 * @category Decorator
 */
export abstract class Method {
  predicator: (...params: any) => Awaitable<boolean> = () => true;

  constructor(public mainFn: DefaultFunction) {}

  get execute() {
    return (...params: any[]): Awaitable<unknown> => {
      return this.getFunction()(...params);
    };
  }

  getFunction() {
    return async (...params: any[]) => {
      if (!(await this.predicator(await this.parseParams(...params)))) return;
      await this.mainFn(await this.parseParams(...params));
    };
  }

  abstract parseParams(...params: unknown[]): Awaitable<any>;
}
