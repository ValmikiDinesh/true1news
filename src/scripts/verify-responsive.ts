import assert from "node:assert/strict";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3099";
const CDP_URL = "http://127.0.0.1:9229";
const VIEWPORTS = [320, 375, 390, 430, 768, 1024, 1440];
const PATHS = [
  "/",
  "/news/andhra-pradesh",
  "/videos",
  "/constitution",
  "/constitution/preamble",
  "/legal-awareness",
  "/admin/login",
];

async function run() {
  const targetsRes = await fetch(`${CDP_URL}/json/list`);
  const targets = (await targetsRes.json()) as Array<{
    id: string;
    type: string;
    webSocketDebuggerUrl: string;
  }>;
  const pageTarget = targets.find((t) => t.type === "page") || targets[0];
  assert.ok(pageTarget?.webSocketDebuggerUrl, "No Chrome CDP page target found");

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise<void>((resolve, reject) => {
    ws.addEventListener("open", () => resolve());
    ws.addEventListener("error", (e) => reject(e));
  });

  let nextId = 1;
  function send(method: string, params: Record<string, unknown> = {}) {
    const id = nextId++;
    return new Promise<Record<string, unknown>>((resolve, reject) => {
      const handler = (event: MessageEvent) => {
        const msg = JSON.parse(String(event.data)) as {
          id?: number;
          result?: Record<string, unknown>;
          error?: { message: string };
        };
        if (msg.id === id) {
          ws.removeEventListener("message", handler);
          if (msg.error) reject(new Error(msg.error.message));
          else resolve(msg.result || {});
        }
      };
      ws.addEventListener("message", handler);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await send("Page.enable");
  await send("Runtime.enable");

  for (const path of PATHS) {
    for (const width of VIEWPORTS) {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height: 844,
        deviceScaleFactor: 1,
        mobile: width < 768,
      });

      await send("Page.navigate", { url: `${BASE_URL}${path}` });
      await new Promise((r) => setTimeout(r, 350));

      const evalRes = (await send("Runtime.evaluate", {
        expression: `JSON.stringify({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          title: document.title
        })`,
        returnByValue: true,
      })) as { result?: { value?: string } };

      const metrics = JSON.parse(evalRes.result?.value || "{}") as {
        scrollWidth: number;
        innerWidth: number;
        title: string;
      };

      assert.ok(
        metrics.scrollWidth <= metrics.innerWidth,
        `Horizontal overflow detected on ${path} at ${width}px: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
      );
    }
    console.log(`PASS: ${path} checked across all 7 viewports (320px–1440px) with 0 horizontal overflow`);
  }

  ws.close();
}

run().catch((err) => {
  console.error("Responsive check failed:", err);
  process.exit(1);
});
