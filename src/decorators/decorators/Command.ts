import { MetadataStorage } from "../../logic";
import { KCommand } from "../classes";
import { CommandOptions, Interaction } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";

export function Command(options: CommandOptions): MethodDecoratorEx {
  return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
    const command = KCommand.create(options, target.constructor.name, key, descriptor?.value);
    command.predicator = (interaction: Interaction) => {
      const { keyword, type } = options;
      if (type == "always") return true;

      const keywordArray = Array.isArray(keyword) ? keyword : [keyword];
      const prefixArray = command.prefixes.length == 0 ? [""] : command.prefixes;
      const array = prefixArray.map((v) => keywordArray.map((k) => `${v}${k}`)).flat();

      switch (type) {
        case "hear":
          if (array.some((v) => v == interaction.text)) return true;
          break;
        case "start":
          if (array.some((v) => interaction.text.startsWith(v))) return true;
          break;
        case "include":
          if (array.some((v) => interaction.text.includes(v))) return true;
          break;
        default:
          if (array.some((v) => v == interaction.text)) return true;
          break;
      }

      return false;
    };

    MetadataStorage.instance.addNode(command);
  };
}
