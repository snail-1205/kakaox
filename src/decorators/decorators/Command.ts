import { MetadataStorage } from "../../logic";
import { KCommand } from "../classes";
import { CommandOptions, Interaction } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";

export function Command(options: CommandOptions): MethodDecoratorEx {
  return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
    const command = KCommand.create(options, target.constructor.name, key);
    switch (options.type) {
      case "always":
        command.executors.push((interaction: Interaction) => {
          return true;
        });

        break;
      case "hear":
        command.executors.push((interaction: Interaction) => {
          if (!options.keyword) return true;
          return Array.isArray(options.keyword)
            ? options.keyword.some((v) => v == interaction.text)
            : options.keyword == interaction.text;
        });

        break;
      case "start":
        command.executors.push((interaction: Interaction) => {
          if (!options.keyword) return true;
          return Array.isArray(options.keyword)
            ? options.keyword.some((v) => interaction.text.startsWith(v))
            : interaction.text.startsWith(options.keyword);
        });
        break;
      case "include":
        command.executors.push((interaction: Interaction) => {
          if (!options.keyword) return true;
          return Array.isArray(options.keyword)
            ? options.keyword.some((v) => interaction.text.includes(v))
            : interaction.text.includes(options.keyword);
        });
        break;

      default:
        break;
    }
    command.executors.push(descriptor?.value);

    MetadataStorage.instance.addDecorator(command);
  };
}
