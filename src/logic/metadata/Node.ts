import { Decorator, KCommand, KGuard, KOn } from "../../decorators";
import { Awaitable } from "../../types";

export class XNode {
  command?: KCommand;
  on?: KOn;
  guards: KGuard[] = [];

  private constructor(public name: string, public key: string) {}

  setDecorator(instance: Decorator) {
    if (instance instanceof KCommand) {
      this.command = instance;
    } else if (instance instanceof KOn) {
      this.on = instance;
    } else if (instance instanceof KGuard) {
      this.guards.push(instance);
    }
    return this;
  }

  getGuardFunction(mainFunc: (...params: unknown[]) => Awaitable<unknown>) {
    const next = async (params: [], index: number) => {
      const nextFn = () => next(params, index + 1);
      const guardToExecute = [...this.guards][index];

      if (guardToExecute) {
        guardToExecute.func(params, nextFn, this.name, this.key);
      } else {
        mainFunc(...params);
      }
    };

    return (...params: []) => next(params, 0);
  }

  static create(name: string, key: string) {
    return new XNode(name, key);
  }
}
