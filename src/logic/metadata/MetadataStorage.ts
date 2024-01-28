import type { KakaoTalkEvent } from "@snail-1205/kakao-easy";
import { AsyncThrottledQueue } from "../queue";
import { XNode } from "./Node";
import { Decorator, DefaultFunction, Root } from "../../types";
import { XRoot } from "./Root";
import _ from "lodash";
import { KSchedule } from "../../decorators";
import { ChannelGuard, UserGuard } from "../../guards";

export class MetadataStorage {
    private static _instance: MetadataStorage;

    private _roots: Map<string, XRoot> = new Map();
    private _nodes: Array<XNode> = [];

    events: [keyof KakaoTalkEvent, DefaultFunction[]][] = [];
    actionQueue = new AsyncThrottledQueue(500);
    locks = new Map<string, boolean>();
    admins = new Set<string>();

    addRoot(instance: Root) {
        const root = this._roots.get(instance.name);
        if (root) {
            root.setRoot(instance);
        } else {
            this._roots.set(instance.name, XRoot.create(instance.name).setRoot(instance));
        }
    }

    get prefixes() {
        return _.uniq(
            Array.from(this._roots.values())
                .map((v) => Array.from(v.prefix))
                .flat()
        );
    }

    get nodes() {
        return this._nodes;
    }

    get roots() {
        return this._roots;
    }

    get schedule(): KSchedule[] {
        return this._nodes
            .filter((v) => v.schedule.length > 0)
            .map((v) => v.schedule)
            .flat();
    }

    addNode(instance: Decorator) {
        const node = this._nodes.find((v) => v.name == instance.name && v.key == instance.key);
        if (node) {
            node.setDecorator(instance);
        } else {
            this._nodes.push(XNode.create(instance.name, instance.key).setDecorator(instance));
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

    build() {
        this.buildOns();
        this.buildCommands();
        this.buildSchedule();
    }

    private buildCommands() {
        for (const node of this._nodes.filter((v) => v.command)) {
            const target = this.events.find((v) => v[0] == "message");
            const root = this._roots.get(node.name);

            if (root) {
                for (const prefix of root.prefix) {
                    node.command!.addPrefix(prefix);
                }
                const { channelOption, userOption } = root;

                channelOption &&
                    node.guards.push(
                        ChannelGuard({
                            channels: channelOption.channels,
                            includes: channelOption.includes ?? true,
                            open: channelOption.open
                        })
                    );
                userOption &&
                    node.guards.push(UserGuard({ userIds: userOption.userIds, includes: userOption.includes }));
            }

            for (const { index, parserFn } of node.parameters) {
                node.command!.parsers.push([index, parserFn]);
            }

            if (target) {
                target[1].push(node.getGuardFunction(node.command!.execute));
            } else {
                this.events.push(["message", [node.getGuardFunction(node.command!.execute)]]);
            }
        }
    }

    private buildOns() {
        for (const node of this._nodes.filter((v) => v.on)) {
            const root = this._roots.get(node.name);
            if (root) {
                const { channelOption, userOption } = root;

                channelOption &&
                    node.guards.push(
                        ChannelGuard({
                            channels: channelOption.channels,
                            includes: channelOption.includes ?? true,
                            open: channelOption.open
                        })
                    );
                userOption &&
                    node.guards.push(UserGuard({ userIds: userOption.userIds, includes: userOption.includes }));
            }
            const target = this.events.find((v) => v[0] == node.on!.event);
            if (target) {
                target[1].push(node.getGuardFunction(node.on!.execute));
            } else {
                this.events.push([node.on!.event, [node.getGuardFunction(node.on!.execute)]]);
            }
        }
    }

    private buildSchedule() {
        for (const node of this._nodes.filter((v) => v.schedule.length > 0)) {
            const root = this._roots.get(node.name);

            if (root) {
                for (const schedule of node.schedule) {
                    schedule.channelIds = root.channelOption?.channels || [];
                }
            }
        }
    }
}
