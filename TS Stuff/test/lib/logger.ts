import { styleText } from "node:util";

export function log(message: string): void {
    const timestamp = Temporal.Now.zonedDateTimeISO().round({ smallestUnit: "second" }).toPlainDateTime().toString();
    // console.log(`[${timestamp}] ${message}`);
    console.log(styleTimestamp(`[${timestamp}]`), message);
}

export function styleURL(url: any): string {
    return styleText("greenBright", url.toString());
}

export function styleTimestamp(timestamp: any): string {
    return styleText("cyanBright", timestamp.toString());
}

export function styleHighlight(text: any): string {
    return styleText("yellowBright", text.toString());
}

export function styleError(text: any): string {
    return styleText("redBright", text.toString());
}