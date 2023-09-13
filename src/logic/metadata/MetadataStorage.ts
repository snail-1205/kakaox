import { KCommand, KGuard, KKatalk, KOn } from "../../decorators";
import type { KakaoTalkEvent } from "@snail-1205/android-loco";
import { ThrottledQueue } from "../queue";
import { XNode } from "./XNode";

export class MetadataStorage {
  private static _instance: MetadataStorage;

  private _katalks: Array<KKatalk> = [];
  private _nodes: Array<XNode> = [];

  events: [keyof KakaoTalkEvent, ((...params: any[]) => any)[]][] = [];

  actionQueue = new ThrottledQueue(500);

  addKatalk(instance: KKatalk) {
    this._katalks.push(instance);
  }

  addOn(instance: KOn) {
    const node = this._nodes.find((v) => v.name == instance.name && v.key == instance.key);
    if (node) {
      node.setOn(instance);
    } else {
      this._nodes.push(XNode.create(instance.name, instance.key).setOn(instance));
    }
  }

  addCommand(instance: KCommand) {
    const node = this._nodes.find((v) => v.name == instance.name && v.key == instance.key);
    if (node) {
      node.setCommand(instance);
    } else {
      this._nodes.push(XNode.create(instance.name, instance.key).setCommand(instance));
    }
  }

  addGuard(instance: KGuard) {
    const node = this._nodes.find((v) => v.name == instance.name && v.key == instance.key);
    if (node) {
      node.guards.push(instance);
    } else {
      this._nodes.push(XNode.create(instance.name, instance.key).addGuard(instance));
    }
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
    for (const node of this._nodes.filter((v) => v.command)) {
      const target = this.events.find((v) => v[0] == "message");

      if (target) {
        target[1].push(node.getGuardFunction(node.command!.execute));
      } else {
        this.events.push(["message", [node.getGuardFunction(node.command!.execute)]]);
      }
    }
  }

  buildOns() {
    for (const node of this._nodes.filter((v) => v.on)) {
      const target = this.events.find((v) => v[0] == "message");

      if (target) {
        target[1].push(node.getGuardFunction(node.on!.execute));
      } else {
        this.events.push([node.on!.event, [node.getGuardFunction(node.on!.execute)]]);
      }
    }
  }
}
