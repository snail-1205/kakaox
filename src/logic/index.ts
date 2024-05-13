export * from "./metadata";

export function fromSecondString(str: string) {
    const splitArr = str.split(" ");
    if (splitArr.length <= 1) return;
    if (splitArr.length == 2 && splitArr[1] == "") return;
    return str.substring(str.indexOf(splitArr[1] || ""));
}
