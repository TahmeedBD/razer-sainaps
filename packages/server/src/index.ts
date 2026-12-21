import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { createServer } from "node:net";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { DEFAULT_PORT, PORT_SCAN_LIMIT, WEB_DIST_DIR } from "./config.js";
import { createApiRouter } from "./routes/api.js";
import { CatalogService } from "./services/catalog.service.js";
import { ChromaService } from "./services/chroma.service.js";
import { StateService } from "./services/state.service.js";
import { openBrowser } from "./utils/browser.js";

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".map": "application/json; charset=utf-8",
};

interface CliArgs {
  port: number;
  noOpen: boolean;
  appWindow: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  let port = DEFAULT_PORT;
  let noOpen = false;
  let appWindow = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--no-open") {
      noOpen = true;
    } else if (arg === "--app-window") {
      appWindow = true;
    } else if (arg === "--port" && argv[i + 1]) {
      const parsed = Number.parseInt(argv[i + 1] ?? "", 10);
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
        port = parsed;
      }
      i += 1;
    }
  }

  return { port, noOpen, appWindow };
}

async function isSainapsRunning(port: number): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 800);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/status`, { signal: controller.signal });
    if (!res.ok) return false;
    const data = (await res.json()) as { chroma?: unknown; activeColor?: unknown };
    return Boolean(data && typeof data === "object" && "chroma" in data && "activeColor" in data);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolvePort) => {
    const tester = createServer();
    tester.once("error", () => resolvePort(false));
    tester.once("listening", () => {
      tester.close(() => resolvePort(true));
    });
    tester.listen(port, "127.0.0.1");
  });
}

async function selectPort(preferred: number): Promise<number> {
  for (let offset = 0; offset <= PORT_SCAN_LIMIT; offset += 1) {
    const candidate = preferred + offset;
    if (await isPortAvailable(candidate)) {
      return candidate;
    }
  }
  throw new Error(`No open port found in range ${preferred}..${preferred + PORT_SCAN_LIMIT}`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (await isSainapsRunning(args.port)) {
    const url = `http://127.0.0.1:${args.port}`;
    console.log(`Sainaps is already running at ${url}`);
    if (!args.noOpen) {
      openBrowser(url, args.appWindow);
    }
    return;
  }

  const port = await selectPort(args.port);
  const chroma = new ChromaService();
  const state = new StateService();
  const catalog = new CatalogService();

  const app = new Hono();
  app.route("/api", createApiRouter({ chroma, state, catalog, port }));

  const resolvedDist = resolve(WEB_DIST_DIR);
  const indexHtmlPath = join(resolvedDist, "index.html");

  app.get("*", (c) => {
    const reqPath = c.req.path === "/" ? "index.html" : c.req.path.replace(/^\/+/, "");
    const candidate = resolve(resolvedDist, reqPath);

    if (candidate.startsWith(resolvedDist) && existsSync(candidate)) {
      try {
        if (statSync(candidate).isFile()) {
          const ext = extname(candidate).toLowerCase();
          const mime = MIME_TYPES[ext] ?? "application/octet-stream";
          const body = readFileSync(candidate);
          c.header("Content-Type", mime);
          if (ext === ".html") {
            c.header("Cache-Control", "no-store");
          } else {
            c.header("Cache-Control", "public, max-age=3600");
          }
          return c.body(body);
        }
      } catch {
        // Fall through to SPA fallback
      }
    }

    if (existsSync(indexHtmlPath)) {
      const html = readFileSync(indexHtmlPath);
      c.header("Content-Type", "text/html; charset=utf-8");
      c.header("Cache-Control", "no-store");
      return c.body(html);
    }

    return c.text("Frontend build not found. Run `npm run build` first.", 503);
  });

  const server = serve({
    fetch: app.fetch,
    hostname: "127.0.0.1",
    port,
  });

  const url = `http://127.0.0.1:${port}`;
  console.log(`Sainaps listening on ${url}`);

  // Connect to Razer Chroma SDK and restore last active color (non-fatal if offline)
  void chroma.connect().then(async (status) => {
    if (status.connected) {
      const s = state.getState();
      await chroma.setKeyboardColor(s.activeColor.hex, s.brightness);
      console.log(`Connected to Razer Chroma SDK ${status.version ?? ""}`.trim());
    } else {
      console.warn(`Razer Chroma SDK unavailable: ${status.error ?? "not reachable"}`);
    }
  });

  if (!args.noOpen) {
    openBrowser(url, args.appWindow);
  }

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    await chroma.release();
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((err) => {
  console.error("Fatal server error:", err);
  process.exit(1);
});
