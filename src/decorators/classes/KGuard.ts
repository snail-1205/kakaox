import { GuardFunction } from "../../types";
import { Decorator } from "./Method";

export class KGuard implements Decorator {
  name: string;
  key: string;

  func: GuardFunction;

  protected constructor(name: string, key: string, func: GuardFunction) {
    this.name = name;
    this.key = key;
    this.func = func;
  }

  static create(name: string, key: string, func: GuardFunction): KGuard {
    return new KGuard(name, key, func);
  }
}
