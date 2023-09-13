import { KCommand, KGuard, KOn } from "../../decorators";
import { Awaitable } from "../../types";

export class XNode {
  command?: KCommand;
  on?: KOn;
  guards: KGuard[] = [];

  private constructor(public name: string, public key: string) {}

  setCommand(instance: KCommand) {
    this.command = instance;
    return this;
  }
  setOn(instance: KOn) {
    this.on = instance;
    return this;
  }
  addGuard(...instances: KGuard[]) {
    this.guards.push(...instances);
    return this;
  }
  getGuardFunction(mainFunc: (...params: unknown[]) => Awaitable<unknown>) {
    const next = async (params: [], index: number) => {
      const nextFn = () => next(params, index + 1);
      const guardToExecute = [...this.guards][index];

      if (guardToExecute) {
        guardToExecute.func(params, nextFn);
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
