# Kalki Presence — public interface demo

A limited, original web UI for the Kalki Builds assistant: optional voiced interaction, explicitly saved local notes and tasks, and 60 deterministic demonstration roles. The original Aura avatar is a holographic interface that reflects local voice and interaction states; it does not indicate AI connectivity. No AI provider, Google integration, desktop bridge, paid source or license issuer is included.

Open index.html with all the supplied JavaScript/CSS/assets in the same directory, or serve the files using any static web server. Modern Windows/macOS/Android/iOS browsers are targeted; iPhone/iPad Safari supports adding a hosted website to the Home Screen. The demo includes a web app manifest, touch icons, safe-area styles, touch-friendly controls and a typed fallback. A local file may not support speech or installation. Actual iOS/Android/macOS hardware testing is pending. A Windows EXE cannot run on mobile devices.

Notes, tasks, and demonstrative receipts are stored in the browser on the current device. They are not synchronized. Browser speech recognition is opt-in and may use its provider; typing is the strictly local alternative. Wake phrase is available only in a supporting browser with permission and an active page. No passwords or personal files are accessed.

The 60-role workflow is a deterministic simulation, not verified live AI. Copyright © 2026 Kalki Builds. Original design; all rights reserved unless stated otherwise.

Aura follows your cursor or touch within the avatar. Click, tap, or activate it with Enter or Space to focus the command box. This does not enable the microphone or submit a command. The interface honors reduced-motion settings.

### Optional reply captions

Enable **Show reply captions** next to the avatar. The next demo reply appears below it as text; optional browser speech is still controlled separately. Clear removes the current caption, and switching captions off removes it and stops future captions until enabled again. The caption strip stores no additional history; the existing conversation is unchanged.

Captions show only deterministic public demo replies. Captions never speak, transcribe, or access a microphone on their own.

### Local fast path

Type **time**, **date**, **status**, **help**, **device status**, **memory status**, **hive status**, **show command center**, **show hive**, or **show memory**, then press Send. Only exact allowlisted printable ASCII aliases are accepted. The reply identifies the local fast path, uses the current device clock or local UI counts, and never forwards a prompt, reaches a model, opens another application, or performs a desktop action. The browser's network indicator is not a verified connectivity test. Unrecognized, combined, negated and risky requests remain unexecuted. Existing note/task data entry and synthetic Hive dispatch retain their explicit confirmations.

Run `node test-public-demo.js` for the deterministic public UI regression checks (simulated DOM; not live mobile hardware or speech-provider testing).

### Development progress — 23 December 2026

A separate, **private evaluation** exercised an actual Qwen2.5-1.5B model on a cloud CPU without a paid inference API. One fixed-response request completed through a temporary local-only HTTP endpoint in 6.923 seconds. Separate concise prompt checks produced a correct DHT11 checksum explanation and a complete three-step study schedule; a longer response was truncated. This is limited evidence, not a general accuracy or speed benchmark. Eleven fixture checks and one real HTTP reply check passed.

The public demo above **remains entirely deterministic and is not connected to that model**. No always-on inference service, model weights, private implementation, provider credentials, or desktop connector are included in this repository. Real Windows desktop automation and a commercial release remain unverified.
