import { getTunnelUrl } from "./lib/cloudflaredHandler";
import { GIT_REPO_BRANCH, GIT_REPO_URL, LOCAL_PORT } from "./config";
import { pushCommitMessage } from "./lib/gitHandler";
import { log, styleURL } from "./lib/logger";

const hostSecret = Buffer.from(crypto.getRandomValues(new Uint8Array(256 / 8))).toString("base64url");

log(`Starting local server on port ${styleURL(`http://localhost:${LOCAL_PORT}`)}...`);
const server = Bun.serve({
    port: LOCAL_PORT,
    async fetch(request, server) {
        if (server.upgrade(request)) {
            log(`WebSocket upgrade request accepted: ${request.url}`);
            const hostname = new URL(request.url).hostname;
            if (hostname === "localhost" || hostname === "127.0.0.1") {
                return new Response(`Upgraded as host: ${hostSecret}`, { status: 200 });
            }
            return new Response("Upgraded as guest", { status: 200 });
        }
        log(`WebSocket upgrade request rejected: ${request.url}`);
        return new Response("Upgrade failed", { status: 500 });
    },
    websocket: {
        open(ws) {
            log(`WebSocket connection opened: ${ws.remoteAddress}`);
        },
        message(ws, message) {
            // establish WebRTC connection using the existing WebRTC protocol
            log(`WebSocket message received: ${message}`);
        },
        close(ws) {
            log(`WebSocket connection closed: ${ws.remoteAddress}`);
        }
    },
});
log(`Local server started on port ${styleURL(`http://localhost:${LOCAL_PORT}`)}.`);

const tunnelUrl = await getTunnelUrl(LOCAL_PORT);

const commitMessage = `[test] {tunnelUrl: ${tunnelUrl}}`;

const sha = await pushCommitMessage(GIT_REPO_URL, GIT_REPO_BRANCH, commitMessage);