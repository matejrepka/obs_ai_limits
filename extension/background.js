const ENDPOINT = "http://127.0.0.1:4173/api/usage";
const USAGE_URL = "https://chatgpt.com/settings/usage?tab=overview";
const USAGE_TAB_PATTERNS = [
  "https://chatgpt.com/settings/usage*",
  "https://chatgpt.com/?tab=overview*"
];
const KEEP_ALIVE_ALARM = "keep-chatgpt-usage-tab-open";

async function keepUsageTabOpen() {
  const tabs = await chrome.tabs.query({ url: USAGE_TAB_PATTERNS });
  if (tabs.length === 0) {
    await chrome.tabs.create({ url: USAGE_URL, active: false });
    return;
  }

  const tab = tabs[0];
  if (tab.id !== undefined) await chrome.tabs.reload(tab.id);
}

function scheduleUsageTab() {
  chrome.alarms.create(KEEP_ALIVE_ALARM, { periodInMinutes: 1 });
  keepUsageTabOpen().catch(() => {});
}

chrome.runtime.onInstalled.addListener(scheduleUsageTab);
chrome.runtime.onStartup.addListener(scheduleUsageTab);
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === KEEP_ALIVE_ALARM) keepUsageTabOpen().catch(() => {});
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== "USAGE_UPDATE") return false;

  fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message.usage)
  })
    .then((response) => {
      if (!response.ok) throw new Error(`Overlay server returned ${response.status}`);
      return response.json();
    })
    .then((data) => sendResponse({ ok: true, data }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));

  return true;
});
