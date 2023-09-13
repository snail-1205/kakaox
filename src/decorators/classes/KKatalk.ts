export class KKatalk {
  private _name: string;
  private _description: string;

  get name(): string {
    return this._name;
  }
  set name(value: string) {
    this._name = value;
  }

  get description(): string {
    return this._description;
  }
  set description(value: string) {
    this._description = value;
  }

  protected constructor(name: string, description?: string) {
    this._name = name;
    this._description = description ?? name;
  }

  static create(name: string, description?: string): KKatalk {
    return new KKatalk(name, description);
  }
}
