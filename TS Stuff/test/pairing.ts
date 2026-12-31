type PairingTuple = [
    slug: string, // e.g. "hobbies-household-plastic-palace"
    // key: string,  // short pairing PIN / token
];

const SUFFIX = ".trycloudflare.com";

function toSlug(url: string): string {
    const { hostname } = new URL(url);
    if (!hostname.endsWith(SUFFIX)) {
        throw new Error(`Expected ${SUFFIX} URL, got ${hostname}`);
    }
    return hostname.slice(0, -SUFFIX.length);
}

function fromSlug(slug: string): string {
    return `https://${slug}${SUFFIX}`;
}

export function encodePairingCode(tuple: PairingTuple): string {
    const bytes = new TextEncoder().encode(JSON.stringify(tuple));
    const compressed = Bun.deflateSync(bytes);
    return Buffer.from(compressed).toString("base64url");
}

export function decodePairingCode(code: string): {
    url: string;
    // key: string;
} {
    const raw = Buffer.from(code, "base64url");
    const json = new TextDecoder().decode(Bun.inflateSync(raw));
    const [slug] = JSON.parse(json) as PairingTuple;
    return {
        url: fromSlug(slug),
        // key,
    };
}

console.log(encodePairingCode(["heights-wars-boat-rides"]));
