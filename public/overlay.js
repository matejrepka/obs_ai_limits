const elements = {
  fiveHour: document.querySelector("#five-hour"),
  weekly: document.querySelector("#weekly"),
  session: document.querySelector("#session"),
  fiveHourBar: document.querySelector("#five-hour-bar"),
  weeklyBar: document.querySelector("#weekly-bar"),
  sessionBar: document.querySelector("#session-bar"),
  connection: document.querySelector("#connection"),
  status: document.querySelector("#status")
};

function format(value) {
  if (value === null || value === undefined) return "--%";
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
}

function render(data) {
  elements.fiveHour.textContent = format(data.fiveHourRemaining);
  elements.weekly.textContent = format(data.weeklyRemaining);
  elements.session.textContent = format(data.sessionUsed);
  elements.fiveHourBar.style.setProperty("--progress", (data.fiveHourRemaining ?? 0) / 100);
  elements.weeklyBar.style.setProperty("--progress", (data.weeklyRemaining ?? 0) / 100);
  elements.sessionBar.style.setProperty("--progress", Math.min(data.sessionUsed ?? 0, 100) / 100);
  elements.connection.textContent = data.connected ? "LIVE" : "WAITING";
  elements.connection.dataset.connected = String(data.connected);
  elements.status.textContent = data.connected
    ? `Updated ${new Date(data.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    : "Waiting for your usage page.";
}

const events = new EventSource("/api/events");
events.onmessage = (event) => render(JSON.parse(event.data));
events.onerror = () => {
  elements.connection.textContent = "OFFLINE";
  elements.connection.dataset.connected = "false";
  elements.status.textContent = "Trying to reconnect to the local server.";
};
