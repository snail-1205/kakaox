export * from "./metadata";

export function fromSecondString(str: string) {
    return str.substring(str.indexOf(str.split(" ")[1] || ""));
}
