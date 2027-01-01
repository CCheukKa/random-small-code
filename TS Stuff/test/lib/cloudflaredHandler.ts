import cloudflared from "cloudflared";
import { log, styleURL } from "./logger";

async function queryDoh(host: string): Promise<string[]> {
    const res = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=A`,
        { headers: { accept: "application/dns-json" } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { Answer?: Array<{ data: string; type: number }> };
    return (data.Answer ?? []).filter((r) => r.type === 1).map((r) => r.data);
}

async function waitUntilLive(targetUrl: string, timeoutMs = 60_000): Promise<string | null> {
    const deadline = Date.now() + timeoutMs;
    const host = new URL(targetUrl).hostname;
    let delay = 500;

    while (Date.now() < deadline) {
        try {
            const ips = await queryDoh(host);
            if (ips.length > 0) return ips[0];
        } catch {
            // Ignore transient DoH errors and keep polling
        }

        try {
            const resp = await fetch(targetUrl, {
                method: "HEAD",
                signal: AbortSignal.timeout(3_000),
            });
            if (resp.status > 0) {
                const local = await Bun.dns.lookup(host).catch(() => null);
                return local?.[0]?.address ?? "reachable-via-http";
            }
        } catch {
            // Still propagating or edge not ready
        }

        await Bun.sleep(delay);
        delay = Math.min(delay * 1.3, 3_000);
    }

    return null;
}

export async function getTunnelUrl(port: number): Promise<string> {
    await cloudflared.install(cloudflared.bin, {});

    log(`Starting cloudflared tunnel for ${styleURL(`http://localhost:${port}`)}...`);
    const tunnel = cloudflared.Tunnel.quick(`http://localhost:${port}`);
    const url = await new Promise<string>((resolve) => {
        tunnel.once("url", resolve);
    });

    log(`Tunnel established at ${styleURL(url)}, waiting for it to become reachable...`);
    await waitUntilLive(url);
    log(`Tunnel is now reachable at ${styleURL(url)}`);
    return url;
}