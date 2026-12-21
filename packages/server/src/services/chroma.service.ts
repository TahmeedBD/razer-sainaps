import { performance } from "node:perf_hooks";
import { hexToRgb, rgbToColorRef, type ChromaStatus } from "@sainaps/shared";
import { CHROMA_APP_MANIFEST, CHROMA_BASE_URL } from "../config.js";

interface ChromaProbeResponse {
  core?: string;
  device?: string;
  version?: string;
}

interface ChromaSessionResponse {
  sessionid?: number;
  uri?: string;
  result?: number;
}

interface ChromaResultResponse {
  result?: number;
}

const HEARTBEAT_INTERVAL_MS = 1000;
const SESSION_WARMUP_MS = 500;
const REQUEST_TIMEOUT_MS = 2500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson<T>(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export class ChromaService {
  private uri: string | null = null;
  private sessionId: number | null = null;
  private version: string | null = null;
  private reachable = false;
  private lastLatencyMs: number | null = null;
  private lastError: string | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private connectPromise: Promise<ChromaStatus> | null = null;

  async probe(): Promise<{ reachable: boolean; version: string | null; error: string | null }> {
    try {
      const data = await fetchJson<ChromaProbeResponse>(CHROMA_BASE_URL, { method: "GET" }, 2000);
      this.reachable = true;
      this.version = data.version ?? data.core ?? data.device ?? null;
      this.lastError = null;
      return { reachable: true, version: this.version, error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Chroma SDK unreachable";
      this.reachable = false;
      this.lastError = message;
      return { reachable: false, version: this.version, error: message };
    }
  }

  async connect(): Promise<ChromaStatus> {
    if (this.uri !== null) {
      return this.getStatus();
    }
    if (this.connectPromise !== null) {
      return this.connectPromise;
    }
    this.connectPromise = this.doConnect().finally(() => {
      this.connectPromise = null;
    });
    return this.connectPromise;
  }

  private async doConnect(): Promise<ChromaStatus> {
    const probeResult = await this.probe();
    if (!probeResult.reachable) {
      return this.getStatus();
    }

    try {
      const session = await fetchJson<ChromaSessionResponse>(
        CHROMA_BASE_URL,
        {
          method: "POST",
          body: JSON.stringify(CHROMA_APP_MANIFEST),
        },
        4000,
      );

      if (!session.uri || typeof session.sessionid !== "number") {
        throw new Error("Invalid Chroma SDK session response");
      }

      this.uri = session.uri;
      this.sessionId = session.sessionid;
      this.reachable = true;
      this.lastError = null;

      this.startHeartbeat();
      await sleep(SESSION_WARMUP_MS);
    } catch (err) {
      this.uri = null;
      this.sessionId = null;
      this.lastError = err instanceof Error ? err.message : "Failed to initialize Chroma session";
    }

    return this.getStatus();
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      void this.sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer !== null) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private async sendHeartbeat(): Promise<void> {
    const currentUri = this.uri;
    if (!currentUri) return;
    try {
      await fetchJson<ChromaResultResponse>(
        `${currentUri}/heartbeat`,
        {
          method: "PUT",
          body: "{}",
        },
        2000,
      );
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : "Heartbeat failed";
      // Mark disconnected if the active URI stops responding
      if (this.uri === currentUri) {
        this.stopHeartbeat();
        this.uri = null;
        this.sessionId = null;
      }
    }
  }

  async setKeyboardColor(
    hex: string,
    brightnessPct: number,
  ): Promise<{ ok: boolean; latencyMs: number | null; status: ChromaStatus }> {
    const colorRef = rgbToColorRef(hexToRgb(hex), brightnessPct);

    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (!this.uri) {
        await this.connect();
      }
      if (!this.uri) {
        return { ok: false, latencyMs: null, status: this.getStatus() };
      }

      const start = performance.now();
      try {
        const res = await fetchJson<ChromaResultResponse>(
          `${this.uri}/keyboard`,
          {
            method: "PUT",
            body: JSON.stringify({
              effect: "CHROMA_STATIC",
              param: { color: colorRef },
            }),
          },
          REQUEST_TIMEOUT_MS,
        );
        const latencyMs = Number((performance.now() - start).toFixed(2));
        if (typeof res.result === "number" && res.result !== 0) {
          throw new Error(`Chroma SDK error code ${res.result}`);
        }
        this.lastLatencyMs = latencyMs;
        this.lastError = null;
        this.reachable = true;
        return { ok: true, latencyMs, status: this.getStatus() };
      } catch (err) {
        this.lastError = err instanceof Error ? err.message : "Failed to send keyboard color";
        this.stopHeartbeat();
        this.uri = null;
        this.sessionId = null;
      }
    }

    return { ok: false, latencyMs: null, status: this.getStatus() };
  }

  async release(): Promise<ChromaStatus> {
    const currentUri = this.uri;
    this.stopHeartbeat();
    this.uri = null;
    this.sessionId = null;
    this.lastError = null;

    if (currentUri) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2000);
        try {
          await fetch(currentUri, { method: "DELETE", signal: controller.signal });
        } finally {
          clearTimeout(timer);
        }
      } catch {
        // Best effort release on shutdown or manual disconnect
      }
    }

    return this.getStatus();
  }

  getStatus(): ChromaStatus {
    return {
      connected: this.uri !== null,
      reachable: this.reachable,
      version: this.version,
      sessionId: this.sessionId,
      lastLatencyMs: this.lastLatencyMs,
      error: this.lastError,
    };
  }
}
