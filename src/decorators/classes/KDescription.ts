import { Decorator, GuardFunction } from "../../types";

export class KDescription implements Decorator {
  name: string;
  key: string;

  description: string;

  protected constructor(name: string, key: string, description: string) {
    this.name = name;
    this.key = key;
    this.description = description;
  }

  static create(name: string, key: string, description: string): KDescription {
    return new KDescription(name, key, description);
  }
}
