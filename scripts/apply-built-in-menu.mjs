import fs from "fs";
import path from "path";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

async function siteIsRunning() {
  try {
    const res = await fetch("http://127.0.0.1:3000/api/public", {
      signal: AbortSignal.timeout(1500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

loadEnvLocal();

if (await siteIsRunning()) {
  console.error(
    "The cafe site is running. Stop it, run npm run menu:apply again, then start the site. A running site would save the old menu back over this update.",
  );
  process.exit(1);
}

const { applyBuiltInMenu } = await import("../src/lib/store.ts");
const result = await applyBuiltInMenu();
console.log(
  `Built-in menu applied. Updated ${result.updated}, added ${result.added}, unchanged ${result.unchanged}, removed ${result.removed} dish${result.removed === 1 ? "" : "es"} that were not in menu-data.ts.`,
);
console.log("Start the cafe site again so it loads this menu.");
