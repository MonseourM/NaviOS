# Phase A: Baseline audit and regression harness

Create a formal audit of:

NaviOS shell  
Window manager  
Files and storage  
Accounts/workspaces  
NaviWriter  
NaviPlayer  
NaviCamera  
NaviTote  
Settings  
NaviGate  
Static profile  
Connected profile

The audit should classify findings as:

* P0: data loss, corruption, app cannot launch  
* P1: major workflow blocked or state becomes unrecoverable  
* P2: visible behaviour bug with workaround  
* P3: visual inconsistency or polish defect  
* P4: enhancement

Each reproducible issue should receive:

* ID  
* Affected app  
* Reproduction steps  
* Expected behavior  
* Actual behavior  
* Static/connected/both  
* Desktop/mobile/both  
* Storage impact  
* Fix status  
* Regression test

Attempt to identify most, if not all, subtle NaviWriter or NaviPlayer bugs from file inspection and other methods. Interaction defects need runtime testing. Static analysis can find risky patterns, duplicated storage logic, missing error handling, absolute sizing, and inconsistent import paths.

A built-in diagnostic mode would be valuable because of the lack of DevTools. NaviOS should have a **System Diagnostics** page that displays:

* Current release/profile  
* Current origin  
* Viewport and internal desktop dimensions  
* IndexedDB availability  
* Used and estimated storage  
* Service-worker status  
* Backend endpoints and connection state  
* Last application error  
* Recently rejected imports  
* Installed app versions  
* Exportable diagnostic report

---

# **Phase B: NaviWriter Repairs**

## **Repair before redesign**

The project includes document handling, PDF-related tooling, Board, Sources, Reference View, import/export, snapshots, and workspace backups. A complete redesign would therefore be high-risk. A **stabilisation and UI-coherence pass** will therefore be employed. Focus on these areas:

### **Document lifecycle**

Every document should have an explicit state:

Clean  
Unsaved  
Saving  
Saved locally  
Exporting  
Import failed  
Recovery available  
Read-only

Autosave should not merely happen invisibly. NaviWriter should expose a compact save-state indicator near the document title. Closing a dirty document should force a save checkpoint or provide recovery.

Likely failure points to audit include:

* Opening two copies of the same document  
* Renaming while autosave is pending  
* Deleting the active document  
* Switching workspace during a save  
* Importing over an existing document  
* Restoring snapshots with unsaved edits  
* Copying documents between workspaces  
* Refreshing during PDF or archive generation  
* Loss of object URLs after reload  
* Undo history surviving when it should have reset

### **Editor chrome**

The current interface should be normalized rather than replaced all at once:

* One toolbar hierarchy  
* One menu language  
* Consistent icon sizes  
* Consistent selected/disabled/hover states  
* Clear page versus board mode distinction  
* Responsive overflow menu instead of compressed controls  
* Stable side-panel widths  
* Predictable context menus  
* Keyboard-focus visibility  
* Mobile toolbars that do not merely shrink desktop controls  
* Document reorganization that corresponds everywhere, and is visually coherent

### **Recovery**

NaviWriter should keep bounded recovery checkpoints separately from normal documents. A practical model would be:

Current document  
Most recent autosave  
Last clean close  
A small rotating set of recovery checkpoints  
User-created snapshots

A recovery screen should explain which copy is newer and show timestamp, title, approximate document size, and source workspace. **This is already employed in part by SnapShots. Build from there.**

It should never silently replace the user’s current file.

Make sure the app has:

* Reliable lifecycle state  
* Stable responsive breakpoints  
* Consolidated file APIs  
* Deterministic window resizing  
* Regression tests for opening, editing, saving, importing, and exporting

---

# **Phase C: NaviPlayer**

## **Audit areas**

Test:

* Importing one large file  
* Importing multiple files  
* Duplicate filenames  
* Unsupported MIME types  
* Files with missing metadata  
* Artwork decoding  
* Object URL cleanup  
* Playlist persistence  
* Resume position persistence  
* Shuffle/repeat state  
* Queue mutation while playing  
* Reload during playback  
* Background/visibility changes  
* Volume and playback-rate persistence  
* Audio-only and video-only media  
* Mobile full-screen behavior  
* Removed source files  
* Storage-quota exhaustion

A common browser-media bug is preserving metadata but losing access to the underlying file after reload. NaviPlayer should clearly distinguish:

Stored inside NaviOS  
Linked for this session  
Remote stream  
Unavailable source

## **UI direction**

**DO NOT REDESIGN THE LAYOUT.** All layout changes will be based upon the preexisting ones. Improvements, however they may occur, are approved to be made with the understanding that they may be rejected in favour of something else.

**Do note:** NaviPlayer should use the same central file broker as NaviWriter instead of maintaining its own independent import/export conventions.

---

# **Phase D: NaviCamera Redesign**

A redesign is justified here because the current interface is poor, and camera UI is comparatively bounded.

Screenshots and Screen recording are also features to be added.

Organize NaviCamera around four layers:

Preview surface  
Capture controls  
Mode/settings controls  
Recent capture strip

## **Desktop**

* Large centered preview  
* Bottom capture bar  
* Photo/video switch adjacent to capture  
* Camera and microphone selectors in a settings panel  
* Timer, mirroring, quality, and grid as secondary controls  
* Recent captures in a collapsible side strip

## **Mobile**

* Full-bleed preview  
* Thumb-reachable capture button  
* Mode switch directly beneath or above capture  
* Camera flip control near the primary button  
* Settings sheet rather than a permanently visible toolbar  
* Safe-area support  
* Orientation-aware controls

## **Required states**

The app must visibly handle:

Permission not requested  
Permission denied  
No camera  
No microphone  
Camera in use elsewhere  
Initializing  
Ready  
Recording  
Capture processing  
Storage failed

The interface should not display an empty black rectangle and expect the user to psychically infer which browser permission failed.

---

# **Phase E: Imports, exports, and inter-app transfers**

NaviOS needs a central **File Broker**, not a collection of unrelated `<input type="file">` handlers.

## **Canonical file record**

Each imported item should receive a shared record resembling:

{  
id: 'stable-generated-id',  
name: 'example.pdf',  
mime: 'application/pdf',  
size: 123456,  
createdAt: 'ISO timestamp',  
modifiedAt: 'ISO timestamp',  
source: 'local-import',  
storage: 'indexeddb',  
ownerApp: 'naviwriter',  
workspaceId: 'workspace-id',  
metadata: {},  
}

Files should be addressed by stable IDs, not object URLs. Object URLs should be temporary views created and revoked by the broker.

## **Inter-app handoff**

Apps should not download and re-import files to communicate. NaviOS should support an intent-style API:

NaviOS.files.open({  
fileId,  
targetApp: 'naviwriter',  
action: 'insert',  
});

*Examples:*

NaviCamera → send capture to NaviWriter  
NaviCamera → add video to NaviPlayer  
NaviWriter → open exported PDF in Files  
NaviTote → save received file into Files  
NaviCamera → send screenshot to NaviWriter  
Files → choose an app to open a selected item

## **Import center**

Large or multiple imports should show:

Queued  
Reading  
Validating  
Storing  
Complete  
Failed  
Cancelled

The user should be able to retry failed items without repeating the entire batch, and the ui **must be equally as intuitive**.

## **Export center**

Exports should support:

Download  
Save into NaviOS Files  
Send to another NaviOS app  
Share through NaviTote  
Create workspace backup

The central broker must handle filename collisions consistently:

Replace  
Keep both  
Cancel  
Apply to all

This platform work should precede NaviTote and NaviCode because both depend heavily on reliable file objects.

---

# **Phase F.1: Window management and host resizing**

NaviOS windows appear to be resized against the host viewport, but restoring the host size does not restore the internal layout correctly.

The conceptual fix is to separate:

* Host viewport  
* NaviOS desktop coordinate space  
* Application window bounds

An application window should retain logical bounds:

{  
x,  
y,  
width,  
height,  
state: 'normal',  
restoreBounds,  
}

When the browser host shrinks, NaviOS should compute a **temporary visible constraint** rather than permanently overwrite the saved logical bounds.

***For example:***

Browser narrows:  
Window is visually clamped to remain reachable.  
Saved normal bounds stay unchanged.

Browser expands:  
Window returns to its saved bounds, unless the user resized it while constrained.

## **Window manager improvements**

* Persist normal bounds separately from maximized bounds  
* Preserve `restoreBounds`  
* Clamp title bars, not entire windows, to maintain recoverability  
* Debounce `ResizeObserver` updates  
* Recalculate maximize bounds on every host resize  
* Restore snapped regions when enough space returns  
* Define minimum app sizes  
* Move oversized windows into view without permanently shrinking them  
* Maintain per-workspace window layouts  
* Handle mobile as a distinct full-screen stack model  
* Avoid mutating saved geometry during browser zoom changes where possible

This should be implemented once in the shell. Apps should respond to their window container, ideally through container queries or their own `ResizeObserver`, instead of inspecting `window.innerWidth`.

---

# **Phase F.2: Overall responsiveness**

Responsiveness should be treated as a system contract:

Narrow phone  
Wide phone  
Tablet  
Small desktop window  
Standard desktop  
Large desktop

Do not force every app through identical breakpoints. NaviOS should expose semantic layout modes:

NaviOS.layout.mode  
// 'compact' \| 'medium' \| 'expanded'

Each app can then adapt meaningfully.

Core rules:

* Minimum touch target around 44 CSS pixels  
* No essential action reachable only by hover  
* No horizontal page scrolling inside ordinary app views  
* Sidebars collapse into drawers below their viable width  
* Toolbars use overflow menus instead of shrinking indefinitely  
* Dialogs fit within visual viewport and safe areas  
* Virtual keyboards do not cover active controls  
* Split views collapse predictably  
* Text zoom does not destroy navigation  
* Apps respond to their container, not merely the browser viewport

---

# **Phase G: Settings “How To” expansion**

The How To section should become an actual offline manual, not a decorative FAQ.

Preffered Structure:

* Getting started  
* Desktop, dock, and app launcher  
* Windows and workspaces  
* Files and storage  
* Importing and exporting  
* NaviWriter  
* NaviPlayer  
* NaviCamera  
* NaviGate browsing modes  
* NaviTote  
* Accounts and profiles  
* Static versus connected mode  
* Backups and recovery  
* Privacy and security  
* Troubleshooting  
* Keyboard shortcuts  
* Diagnostics

Each entry should include:

What this feature does  
What it does not do  
Steps  
Expected result  
Common failure  
Recovery steps  
Static/connected availability  
Desktop/mobile differences

The documentation should be searchable and locally bundled. Contextual Help buttons should deep-link into the relevant article.

Particularly important explanations:

* Why NaviGate cannot embed every site  
* Difference between text, snapshot, hosted-browser, and NaviBypass modes  
* Which party can observe traffic in connected modes  
* What data is local  
* How workspace backup differs from individual export  
* How to recover storage after browser data clearing  
* Why availability differs across managed browsers

---

# **Phase H: Workspace-state indicator**

This should be global and calmly informative, not a permanent red siren.

A compact status pill could show:

Local  
Connected  
Limited  
Offline  
Error

Opening the status panel should show independent subsystems:

* Frontend profile: Static / Connected  
* Local storage: Ready / Degraded / Failed  
* Snapshot proxy: Connected / Unconfigured / Unreachable  
* Hosted browser: Connected / Unconfigured / Unreachable  
* NaviBypass: Connected / Disabled / Lease unavailable  
* Wisp relay: Connected / Unavailable  
* Service worker: Active / Updating / Failed  
* Workspace backup: Current / Due / Failed

The indicator must distinguish ***unconfigured*** from ***broken***. In static mode, “no backend” is intentional, not an error.

It should never suggest that a proxy is connected merely because an endpoint string exists. Connection state needs evidence from a bounded health check.

---

# **Phase I: NaviTote shared clipboard**

Implementation should be layered.

## **Tier 1: same origin, same device**

Use `BroadcastChannel` for windows and tabs on the same NaviOS origin. This supports:

* Text  
* Links  
* Small JSON payloads  
* Notifications that a shared file record exists

Large files should remain in IndexedDB and be referenced by ID rather than copied into the channel.

## **Tier 2: nearby direct transfer**

A WebRTC data channel can support device-to-device transfer after pairing. Signaling is still needed, but the relay only exchanges connection metadata; the content can travel peer-to-peer when networking conditions permit.

Pairing could use:

One-time code  
QR code  
Explicit accept screen  
Device name  
Expiry

WebRTC is not guaranteed to connect directly on every network. A TURN relay may be required, which introduces operating cost and backend complexity.

## **Tier 3: relay mailbox**

A lightweight backend can hold encrypted messages and files for asynchronous delivery. This is the only tier that naturally supports:

> Send from one device now, receive on another device later.

Recommended security design:

* Client-side encryption before upload  
* Short-lived pairing keys  
* Device list with revoke controls  
* Expiring messages/files  
* Explicit maximum sizes  
* No permanent server-readable clipboard history  
* Manual or opt-in automatic deletion  
* Clear indication of local versus relayed transfer

The browser Clipboard API should not be treated as universal background clipboard access. Browsers restrict clipboard reads and writes, often requiring secure contexts, permissions, and user gestures. NaviTote should primarily be a NaviOS inbox/outbox, with “Copy” and “Paste” buttons where permitted.

---

# **Phase J (Optional): NaviCode**

## **Static NaviCode**

A static version can provide:

* Code editor using CodeMirror 6 or Monaco  
* File tree backed by NaviOS Files  
* Tabs  
* Search and replace  
* Syntax highlighting  
* JSON/CSS/HTML/JavaScript validation  
* Markdown preview  
* Diff view  
* Formatting where browser-compatible formatters are bundled  
* Project import/export  
* Local autosave  
* Optional preview iframe  
* Web-worker language services for selected languages

For NaviOS, favor CodeMirror 6\. We will build it up as we go.

### Preview model

For HTML/CSS/JavaScript projects:

Project files  
→ generated Blob or service-worker-backed preview  
→ sandboxed iframe

The preview must use restrictive sandboxing and should not inherit powerful NaviOS APIs by default.

## **Connected NaviCode**

A server-backed mode could provide:

* Real filesystem  
* Git operations  
* Terminal  
* Package installation  
* Build commands  
* Language servers  
* Long-running processes  
* Port previews

That is effectively a remote development environment. It requires authentication, isolation, resource limits, and process/container management. It should be a separately operated capability, not something silently bundled with the NaviOS static frontend.

The interface should explicitly show:

Local editor mode  
Remote workspace mode

## Implementation Stages

### **Phase J.1: polished editor**

* Syntax highlighting  
* Tabs  
* File tree  
* Find/replace  
* Undo/redo  
* Multiple cursors  
* Folding  
* Bracket matching  
* Autocomplete  
* Diagnostics  
* Formatting  
* Theme support  
* Reliable persistence  
* Mobile-safe editing

CodeMirror can deliver this convincingly.

### **Phase J.2: local IDE**

* Multi-file project model  
* Cross-file JavaScript/TypeScript intelligence  
* Go to definition  
* Find references  
* Rename symbol  
* Problems panel  
* Diff editor  
* HTML/CSS/JS live preview  
* Project-wide search  
* Import/export through NaviOS Files

CodeMirror can deliver this, but we must integrate a language engine and build IDE UI around it.

### **Phase J.3: connected development environment**

* LSP servers  
* Terminal  
* Git  
* Package installation  
* Build processes  
* Port forwarding  
* Python/Node/other runtimes  
* Remote filesystem

The hard problem is the authenticated backend workspace and process isolation. If there is ever a point where these are unimplementable, notify me immediately. I will then determine what we will and won’t do.

# ---

Reviewed Implementation Phases:

## Phase A

## Phase B

## Phase C

## Phase D

## Phase E

## Phase F.1 & F.2 **Together**

## Phase G

## Phase H

## Phase I

## *Phase J and it’s parts will be done separately*

## Phase J

## Phase J.2

## Phase J.3

# **The one thing that would not do**

Do not redesign NaviWriter, NaviPlayer, Camera, Files, and the shell in a single iteration. A platform-level file broker and corrected window manager will naturally change how every app behaves. Note also that file creation is completely allowed. There is one file count limit implaced upon you: there should be no more than 1000 files, and no single file should exceed 25 megabytes.