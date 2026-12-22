const SYNC_INTERVAL_MS = 15_000;
let lastPayload = "";
let lastSentAt = 0;

function isUsagePage() {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    window.location.hostname === "chatgpt.com" &&
    (path.includes("/settings/usage") || hash.includes("settings/usage"))
  );
}

function readProgressValue(element) {
  const rawValue =
    element.value ??
    element.getAttribute("value") ??
    element.getAttribute("aria-valuenow");
  const value = Number(rawValue);
  return Number.isFinite(value) ? value : null;
}

function readUsage() {
  if (!isUsagePage()) return null;
  const progressBars = [
    ...document.querySelectorAll(
      'progress[max="100"], [role="progressbar"][aria-valuemax="100"]'
    )
  ];
  if (progressBars.length < 2) return null;

  const fiveHourRemaining = readProgressValue(progressBars[0]);
  const weeklyRemaining = readProgressValue(progressBars[1]);
  if (fiveHourRemaining === null || weeklyRemaining === null) return null;

  return { fiveHourRemaining, weeklyRemaining };
}

function syncUsage() {
  const usage = readUsage();
  if (!usage) {
    lastPayload = "";
    return;
  }

  const payload = JSON.stringify(usage);
  if (payload === lastPayload && Date.now() - lastSentAt < 10_000) return;
  lastPayload = payload;
  lastSentAt = Date.now();

  chrome.runtime.sendMessage({ type: "USAGE_UPDATE", usage }, () => {
    if (chrome.runtime.lastError) {
      lastPayload = "";
      lastSentAt = 0;
    }
  });
}

const observer = new MutationObserver(syncUsage);
observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["value", "aria-valuenow"]
});

syncUsage();
setInterval(syncUsage, SYNC_INTERVAL_MS);
