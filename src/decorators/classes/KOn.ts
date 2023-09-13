import { KakaoTalkEvent } from "@snail-1205/android-loco";
import { Method } from "./Method.js";

type CreateStructure = {
  event: keyof KakaoTalkEvent;
};

/**
 * @category Decorator
 */
export class KOn extends Method {
  protected _event: keyof KakaoTalkEvent;

  get event(): keyof KakaoTalkEvent {
    return this._event;
  }
  set event(value: keyof KakaoTalkEvent) {
    this._event = value;
  }

  protected constructor(data: CreateStructure) {
    super();
    this._event = data.event;
  }

  static create(data: CreateStructure): KOn {
    return new KOn(data);
  }

  parseParams(...params: unknown[]) {
    return params;
  }
}
