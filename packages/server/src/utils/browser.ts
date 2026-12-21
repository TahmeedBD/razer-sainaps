import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const WINDOWS_BROWSERS = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

export function openBrowser(url: string, appWindow: boolean): void {
  if (process.platform === "win32") {
    if (appWindow) {
      for (const exe of WINDOWS_BROWSERS) {
        if (existsSync(exe)) {
          const child = spawn(exe, [`--app=${url}`, "--window-size=1320,860"], {
            detached: true,
            stdio: "ignore",
          });
          child.unref();
          return;
        }
      }
    }
    const child = spawn("cmd", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore",
    });
    child.unref();
    return;
  }

  const opener = process.platform === "darwin" ? "open" : "xdg-open";
  const child = spawn(opener, [url], {
    detached: true,
    stdio: "ignore",
  });
  child.unref();
}
