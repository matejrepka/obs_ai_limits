# ChatGPT Usage OBS Overlay

A small local overlay that shows:

- 5-hour remaining
- Weekly remaining
- Usage accumulated during the current streaming session

The session counter adds every decrease in the 5-hour allowance. When that allowance resets upward, the counter keeps its total and continues accumulating. It can exceed 100%.

## Start the overlay

Requires Node.js 18 or newer.

```powershell
npm start
```

Or double-click [start-overlay.cmd](<C:/Users/matej/Desktop/Work/side_projects/obs/start-overlay.cmd>) to start it in the background. It does nothing when the server is already running.

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The session counter starts at zero whenever the server starts.

## Install the browser bridge

A normal localhost page cannot read a `chatgpt.com` page because browsers isolate different origins. The included extension bridges only the two usage percentages to the local server.

1. In Chrome, open `chrome://extensions`. In Edge, open `edge://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select the `extension` folder from this project.
5. Keep [https://chatgpt.com/settings/usage?tab=overview](https://chatgpt.com/settings/usage?tab=overview) open while streaming. The older `?tab=overview#settings/Usage` URL is supported too.

The overlay changes from `WAITING` to `LIVE` after it finds the two `progress[max="100"]` elements on that usage page. The extension opens that Usage page in an inactive browser tab automatically, then refreshes only that tab every 60 seconds. It never refreshes regular ChatGPT conversations.

## Add it to OBS

1. Add a **Browser** source.
2. Set URL to `http://127.0.0.1:4173`.
3. Set width to `444` and height to `260`.
4. Leave **Shutdown source when not visible** off if you want the status connection to remain warm.

The webpage itself is transparent. OBS will composite the compact dark panel over the stream.

## Start a fresh session

Restart the local server, or run:

```powershell
Invoke-RestMethod -Method Post http://127.0.0.1:4173/api/session/reset
```

The next reading becomes the new baseline.

## Local API

- `GET /api/usage` returns the current values.
- `POST /api/usage` accepts `{ "fiveHourRemaining": 72, "weeklyRemaining": 16 }`.
- `POST /api/session/reset` clears the session accumulator.
- `GET /api/events` streams live updates with Server-Sent Events.

By default the server listens only on `127.0.0.1`. To expose it on your local network, set `OVERLAY_HOST=0.0.0.0` before starting it. Only do this on a network you trust.
