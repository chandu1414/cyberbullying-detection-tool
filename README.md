# Cyberbullying Detection and Escalation Tool

A real-time **Simulated Browser Extension and Moderation Engine** built with native frontend web technologies. The project simulates a browser extension's content-script running on a mock social media feed to detect, blur, and escalate abusive comments using fundamental **Data Structures and Algorithms (DSA)**.

---

## 🚀 Key Features

* **Browser Extension Simulation**: Redesigned UI with a split-screen viewport showing a simulated social network feed on the left and a floating **Extension Popup panel** on the right.
* **Content Filtering (On/Off Switch)**: Toggles the content-script scan on the page dynamically. When enabled, comments matching toxic terms are instantly blurred.
* **Dynamic Blur & Reveal**: Flagged comments are hidden behind a CSS blur filter with a `"Reveal Text"` toggle button.
* **Custom Keyword Blocklist (Set)**: Add or delete custom abusive keywords dynamically from the extension interface.
* **FIFO Scanned Feed (Queue)**: Preserves the chronological order of all scanned comments.
* **LIFO Audit Logs (Stack)**: Pushes flagged comments to a Last-In-First-Out stack, placing the most recent violations at the top for administrative review.
* **Escalation Engine (Map)**: Monitors violation counts per user. Crossing the threshold ($\ge 3$ violations) triggers alert modals and warning banners.
* **Data Exporters**: Export moderation records to local storage as `.txt` or `.json` logs.

---

## 🛠️ DSA Architecture

This project is built from scratch with zero framework dependencies to demonstrate the practical application of fundamental data structures:

| Data Structure | Implementation Name | Time Complexity | Purpose / System Role |
| :--- | :--- | :--- | :--- |
| **Set** | `AbuseDetectorSet` | **$O(1)$** average | Stores toxic vocabulary; tokenizes sentences for instant keyword lookup. |
| **Queue** | `MessageQueue` | **$O(1)$** enqueue/dequeue | Handles FIFO buffer sequential feed tracking. |
| **Stack** | `AbuseStack` | **$O(1)$** push/pop | Holds LIFO list of flagged incidents, prioritising recent offenses. |
| **Map** | `EscalationManager` | **$O(1)$** read/write | Tracks warning count map (`username` $\rightarrow$ `violations`). |

---

## 📁 Project Structure

* **`index.html`**: Defines the multi-tab layout, including the simulated social network feed, the floating extension panel, the moderation audit log table, and alert modals.
* **`styles.css`**: Styling sheets configuring the dark glassmorphic panels, avatars, animated sliders, toast alerts, and blur filters.
* **`dsa.js`**: Holds the core logic and JavaScript classes for `AbuseDetectorSet`, `MessageQueue`, `AbuseStack`, and `EscalationManager`.
* **`app.js`**: Glues the DOM events to the DSA engine, coordinates dynamic rendering, and handles page action handlers (click to reveal, dynamic word tags deletion).

---

## ⚙️ Local Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/chandu1414/cyberbullying-detection-tool.git
   ```
2. **Navigate to folder**:
   ```bash
   cd cyberbullying-detection-tool
   ```
3. **Run a local web server**:
   * *Using Python*:
     ```bash
     python -m http.server 8000
     ```
   * *Using Node.js*:
     ```bash
     npx serve
     ```
4. **Open the browser**:
   Navigate to `http://localhost:8000` to interact with the project!

---

## 🧪 How to Verify / Test

1. **Observe Demo comments**: On load, three clean messages and one abusive comment are loaded. Note that the abusive message is automatically blurred.
2. **Test Toggle Filter**: Click the **On/Off slider** in the extension header. Toggle it off to remove the blur filter from the feed; toggle it back on to re-apply the filter.
3. **Click to Reveal**: Press the `"Reveal Text"` button on a blurred comment to inspect the contents, or press `"Hide Text"` to blur it again.
4. **Add Custom Words**: In the *Extension Dictionary* section, add a word (e.g. `"spam"`). Try writing a comment containing that word; verify it gets blurred.
5. **Delete Words**: Click the `×` next to any keyword tag in the extension list. Post a comment containing that word to verify it is no longer censored.
6. **Trigger Escalation**: Post three abusive comments from the same profile (e.g. Vishal Rajput). Verify that the Escalation Alert Modal pops up and a warning banner lights up.
7. **View Logs**: Check the sidebar for recent logs, download txt/json files, or switch to the **Flagged Log (Stack)** tab to view the full log history table.
