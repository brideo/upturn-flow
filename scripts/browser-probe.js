// For the synthetic workshop page only. Load the local locked axe.min.js first.
// Evaluate this function in the browser after a fresh load and initial screenshot.
async () => {
  const audit = await window.axe.run(),
    q = (s) => document.querySelector(s),
    b = q("button");
  let schema = false;
  try {
    schema = JSON.parse(q("script").textContent)["@type"] === "WebPage";
  } catch {}
  b.click();
  return {
    width: innerWidth,
    height: innerHeight,
    agent: navigator.userAgent,
    title: document.title,
    description: q("meta[name=description]")?.content || "",
    canonical: q("link[rel=canonical]")?.href || "",
    h1: document.querySelectorAll("h1").length,
    schema,
    copy: document.body.innerText.includes("Saturday at 10 am · Studio 4"),
    open: !!q("#details").offsetHeight,
    color: getComputedStyle(b).backgroundColor,
    overflow: document.documentElement.scrollWidth > innerWidth,
    axe: window.axe.version,
    violations: audit.violations.map((v) => ({ id: v.id, impact: v.impact })),
    loadMs: performance.getEntriesByType("navigation")[0].duration,
  };
};
