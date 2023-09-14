import { KKatalk, Root } from "../../decorators";

export class XRoot {
  private constructor(public name: string) {}

  private _prefixes: Set<string> = new Set();

  addPrefix(prefix: string) {
    this._prefixes.add(prefix);
  }

  deletePrefix(prefix: string) {
    this._prefixes.delete(prefix);
  }

  get prefix() {
    return this._prefixes;
  }

  setRoot(root: Root) {
    if (root instanceof KKatalk) {
      if (Array.isArray(root.options.prefixes)) {
        for (const prefix of root.options.prefixes) {
          this._prefixes.add(prefix);
        }
      } else {
        this._prefixes.add(root.options.prefixes);
      }
    }

    return this;
  }

  static create(name: string) {
    return new XRoot(name);
  }
}
