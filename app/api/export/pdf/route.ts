import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const browserCandidates = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/snap/bin/chromium", "/usr/bin/brave-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"];
async function findBrowser() {
  const { existsSync } = await import("node:fs");
  for (const candidate of browserCandidates) if (existsSync(/*turbopackIgnore: true*/ candidate)) return candidate;
  for (const binary of ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "brave-browser", "chrome", "msedge"]) {
    try { const result = await import("node:child_process").then(({ execFileSync }) => execFileSync("which", [binary], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()); if (result) return result; } catch {}
  }
  return null;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const type = params.get("type") || "all";
  const view = params.get("view") || "day";
  const date = params.get("date") || new Date().toISOString().slice(0, 10);
  const allowedTypes = new Set(["planner", "collection", "important-dates", "all"]);
  const allowedViews = new Set(["day", "week", "month", "year"]);
  if (!allowedTypes.has(type) || (type === "planner" && !allowedViews.has(view))) return NextResponse.json({ error: "Unknown PDF export type." }, { status: 400 });
  const collection = params.get("collection") || "";
  const routeUrl = new URL(`/print?type=${encodeURIComponent(type)}&view=${encodeURIComponent(view)}&date=${encodeURIComponent(date)}&collection=${encodeURIComponent(collection)}`, request.nextUrl.origin);
  const executablePath = await findBrowser();
  if (!executablePath) {
    routeUrl.searchParams.set("fallback", "1");
    return NextResponse.redirect(routeUrl);
  }
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | undefined;
  try {
    browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"] });
    const page = await browser.newPage();
    await page.emulateMediaType("print");
    await page.goto(routeUrl.toString(), { waitUntil: "networkidle0", timeout: 60000 });
    await page.evaluate(async () => { await document.fonts.ready; await new Promise<void>((resolve) => { if ((window as Window & { __PRINT_READY__?: boolean }).__PRINT_READY__) return resolve(); window.addEventListener("planner-print-ready", () => resolve(), { once: true }); }); });
    const pdf = await page.pdf({ format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: `<div style="font:600 9px Arial,sans-serif;color:#1f2f5c;width:100%;padding:0 12mm"><span>Planner</span><span style="float:right">Generated ${new Date().toLocaleString()}</span></div>`, footerTemplate: `<div style="font:9px Arial,sans-serif;color:#4a5a86;width:100%;padding:0 12mm;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>`, margin: { top: "18mm", right: "12mm", bottom: "18mm", left: "12mm" } });
    const safeName = type === "planner" ? `planner-${view}-${date}` : type === "collection" ? `${collection || "life"}` : type === "important-dates" ? "important-dates" : "planner-all";
    return new NextResponse(Buffer.from(pdf), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${safeName}.pdf"`, "cache-control": "no-store" } });
  } catch (error) {
    console.error("PDF export failed", error);
    routeUrl.searchParams.set("fallback", "1");
    return NextResponse.redirect(routeUrl);
  } finally {
    await browser?.close();
  }
}
