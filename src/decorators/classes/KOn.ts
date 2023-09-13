import { KakaoTalkEvent } from "@snail-1205/android-loco";
import { Decorator, Method } from "./Method.js";

type CreateStructure = {
  event: keyof KakaoTalkEvent;
};

/**
 * @category Decorator
 */
export class KOn extends Method implements Decorator {
  protected _event: keyof KakaoTalkEvent;

  get event(): keyof KakaoTalkEvent {
    return this._event;
  }
  set event(value: keyof KakaoTalkEvent) {
    this._event = value;
  }

  protected constructor(data: CreateStructure, public name: string, public key: string) {
    super();
    this._event = data.event;
  }

  static create(data: CreateStructure, name: string, key: string): KOn {
    return new KOn(data, name, key);
  }

  parseParams(...params: unknown[]) {
    return params;
  }
}
