import { ChannelSession, TalkChatData } from "@snail-1205/kakao-easy";
import { MetadataStorage } from "../../logic";
import { ParameterDecoratorEx, ParameterOption } from "../../types";
import { KParameter } from "../classes/KParameter";
import { KCommand } from "../classes";

type QueryParameterOption = {
    query?: string;
};

// export function QueryParam(options: QueryParameterOption = {}): ParameterDecoratorEx {
//     return function (target: Record<string, any>, key: string, index: number) {
//         const parser = ([data, channel]: [TalkChatData, ChannelSession]) => {
//             if (!data.text) return false;
//             const node = MetadataStorage.instance.nodes.find(
//                 ({ key: commandsKey, name }) => key == commandsKey && name == target.constructor.name
//             );
//             if (!node || !(node.command instanceof KCommand)) return false;

//             const command = node.command;

//             for (const keyword of command.keywords) {
//                 const arr = keywordSplitter(keyword);
//                 for (const { type, word, index } of arr) {
//                 }
//             }

//             const [, num] = data.text.split(" ");
//             if (!num || Number.isNaN(+num)) return options.default;
//             if (!options.predicator || options.predicator(+num)) return +num;
//         };
//         const parameter = KParameter.create({ parser }, target.constructor.name, key, index);

//         MetadataStorage.instance.addNode(parameter);
//     };
// }

type SplitSection = {
    type: "default" | "splitter" | "keyword";
    word: string;
    index: number;
};

function keywordSplitter(keyword: string) {
    const array = Array.from(keyword);

    const result: SplitSection[] = [];
    let tempResult: string[] = [];
    let tempIndex = 0;
    for (const index in array) {
        const word = array[index]!;
        if (word == "{") {
            if (tempResult.length > 0) {
                result.push({ type: "default", word: tempResult.join(""), index: +index });
            }
            tempIndex = +index + 1;
            result.push({ type: "splitter", word: "{", index: tempIndex! });
        } else if (word == "}") {
            if (tempResult.length > 0) {
                result.push({ type: "keyword", word: tempResult.join(""), index: tempIndex! });
            }
            tempIndex = +index + 1;
            result.push({ type: "splitter", word: "{", index: +index });
        } else if (+index == array.length - 1) {
            tempResult.push(word);
            result.push({ type: "default", word: tempResult.join(""), index: tempIndex! });
        } else {
            tempResult.push(word);
        }
    }

    return result;
}
