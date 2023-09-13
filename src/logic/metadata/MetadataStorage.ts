import { KCommand, KKatalk, KOn } from "../../decorators";
import type { KakaoTalkEvent } from "@snail-1205/android-loco";
import { ThrottledQueue } from "../queue";

export class MetadataStorage {
  private static _instance: MetadataStorage;

  private _katalks: Array<KKatalk> = [];
  private _ons: Array<KOn> = [];
  private _commands: Array<KCommand> = [];

  events: [keyof KakaoTalkEvent, ((...params: any[]) => any)[]][] = [];

  actionQueue = new ThrottledQueue(500);

  addKatalk(instance: KKatalk) {
    this._katalks.push(instance);
  }

  addOn(instance: KOn) {
    this._ons.push(instance);
  }

  addCommand(instance: KCommand) {
    this._commands.push(instance);
  }

  static get instance(): MetadataStorage {
    if (!this._instance) {
      this._instance = new MetadataStorage();
    }
    return this._instance;
  }
  static set instance(value: MetadataStorage) {
    this._instance = value;
  }

  get katalks() {
    return this._katalks;
  }

  async build() {
    this.buildOns();
    this.buildCommands();
  }

  buildCommands() {
    for (const cmd of this._commands) {
      const target = this.events.find((v) => v[0] == "message");
      if (target) {
        target[1].push(cmd.getFunction());
      } else {
        this.events.push(["message", [cmd.getFunction()]]);
      }
    }
  }

  buildOns() {
    for (const on of this._ons) {
      const target = this.events.find((v) => v[0] == on.event);
      if (target) {
        target[1].push(on.getFunction());
      } else {
        this.events.push([on.event, [on.getFunction()]]);
      }
    }
  }
}
