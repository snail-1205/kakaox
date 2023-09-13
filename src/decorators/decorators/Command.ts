import { MetadataStorage } from "../../logic";
import { KCommand } from "../classes";
import { CommandOptions, Interaction } from "../../types";
import { MethodDecoratorEx } from "../../types/decorators";

export function Command(options: CommandOptions): MethodDecoratorEx {
  return function (target: Record<string, any>, key: string, descriptor?: PropertyDescriptor) {
    const command = KCommand.create(options);
    switch (options.type) {
      case "hear":
        command.guards.push((interaction: Interaction) => {
          return Array.isArray(options.keyword)
            ? options.keyword.some((v) => v == interaction.text)
            : options.keyword == interaction.text;
        });

        break;
      case "start":
        command.guards.push((interaction: Interaction) => {
          return Array.isArray(options.keyword)
            ? options.keyword.some((v) => interaction.text.startsWith(v))
            : interaction.text.startsWith(options.keyword);
        });
        break;
      case "include":
        command.guards.push((interaction: Interaction) => {
          return Array.isArray(options.keyword)
            ? options.keyword.some((v) => interaction.text.includes(v))
            : interaction.text.includes(options.keyword);
        });
        break;

      default:
        break;
    }
    command.guards.push(descriptor?.value);

    MetadataStorage.instance.addCommand(command);
  };
}
