# Demo recordings to capture

Recordings to make by hand for the [demo page](https://zdesk.dev/demo), most
useful first, and how to put one on the site. Tick a recording off, or delete
its section, once it is published.

The page already covers iPhone, iPad, Mac and Linux browsers to Windows;
Windows, iPhone, Android and Linux browsers to a Mac; and one Mac to Linux. It
has no Android to Windows, no Windows to Windows, and nothing that shows a session
surviving a reload, moving to another device or following a resized window.

These need only a Windows PC, a Mac, an iPhone, an iPad, an Android phone and a
headless wlshare host. Camera and microphone redirection, two physical monitors
and a physical Linux desktop are left out.

## Before every recording

Everything on screen becomes public, on both the device and the remote desktop.

- [ ] Use a new browser profile: no bookmarks bar, extensions, signed-in
      account or other tabs. Address-bar suggestions show your history too.
- [ ] Give the gateway, instance and targets neutral names such as `demo` and
      `windows`. The picker shows each target's address, so start recording
      after it, or use an address you don't mind showing.
- [ ] On the remote desktop, close personal files and apps, and stay out of
      _About This Mac_ and _System > About_: they show the serial number or
      device ID.
- [ ] Turn on Do Not Disturb on both. Check the Dock, the taskbar and the menu
      bar for app badges.
- [ ] Play only media you may republish, such as
      [Big Buck Bunny](https://peach.blender.org/) (CC BY 3.0, so credit it in
      the caption).
- [ ] Do a practice run. Aim for 30 to 60 seconds and one idea. Hold still for
      two seconds at the start and end, and move the pointer slowly.

| Device       | Record with                                 | Settings                                                                                                                   |
| ------------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Windows      | OBS Studio, display capture                 | 1920×1080, 30 fps, desktop audio only if the demo has sound                                                                |
| Mac          | OBS Studio, or ⇧⌘5 for a demo without sound | The display's full Retina size, 30 fps. ⇧⌘5 doesn't record the Mac's sound.                                                |
| iPhone, iPad | Screen Recording in Control Center          | Microphone off. Touches aren't drawn, so pause between gestures.                                                           |
| Android      | Screen recorder in Quick Settings           | Microphone off. Turn on _Show touches on screen_ if your phone has it. Hold the phone upright, like the iPhone recordings. |

## Recordings

### 1. Android → Windows

The first demo from Android to Windows.

- **Setup:** Chrome on Android, over HTTPS. Under _Graphics_, choose _H.264 full
  screen (beta)_, which takes the least memory on a phone.
- **Steps:**
  1. Start on the connected Windows desktop, fitted to the phone's width.
  2. Slide one finger to move the pointer, then tap to open Notepad.
  3. Pinch to zoom in on it.
  4. Open the menu, choose _Soft keyboard_ and type a short sentence.
  5. Zoom out and scroll a web page with two fingers.
- **Must show:** the pointer moving like a trackpad's, not jumping to the finger.
- **Title:** Android → Windows
- **Caption:** Use the screen as a trackpad in Chrome on Android, pinch to zoom
  and type in Notepad with the on-screen keyboard.

### 2. Continue on the phone

No current demo shows a desktop moving from one device to another.

- **Setup:** on a computer, connect to Windows and leave a half-written Notepad
  document open. Record only the iPhone. Sign in to the gateway on it first.
- **Steps:**
  1. Open the gateway in Safari. It says _Session in use_.
  2. Tap _Take over_.
  3. In the picker, choose the same target, _H.264 full screen (beta)_ under
     _Graphics_, and _Start_.
  4. Show the same document, then type the end of the sentence.
- **Must show:** _Take over_, and the document as the computer left it. This
  starts a new session on the same desktop, so don't call it a transfer.
- **Title:** Continue a Windows session on an iPhone
- **Caption:** Take over from a computer’s browser and find the same windows open
  on the phone.

### 3. Resize the window, Mac → Windows

- **Setup:** Chrome on the Mac, not full screen. Under _Size_, choose _This
  window's size_. Open File Explorer and a web page side by side on Windows.
- **Steps:**
  1. Drag the browser window's corner to make it much smaller, then wait for
     Windows to follow.
  2. Make it tall and narrow, and wait again.
  3. Make it large again.
- **Must show:** the Windows taskbar meeting the window's edge after each resize,
  with text staying the same size.
- **Title:** Mac → Windows, following the browser window
- **Caption:** Resize the browser window and Windows changes its resolution to
  fit, without scaling the picture.

### 4. Copy and paste both ways, Windows → Mac

Today this is only the last part of `windows-to-mac-one-display`. A shorter
recording could replace that one.

- **Setup:** Chrome on Windows with Notepad beside it, connected to the Mac with
  TextEdit open. Allow clipboard access when Chrome asks, before recording.
- **Steps:**
  1. Copy a sentence in Notepad.
  2. Click into the session and paste it into TextEdit.
  3. Add a few words on the Mac and copy the whole line.
  4. Click back into Notepad and paste it.
- **Must show:** both windows at once, and no Clipboard panel. Keep the menu
  closed, since nothing syncs while it is open, and copy different text each way.
- **Title:** Copy and paste, Windows → Mac
- **Caption:** Copy text on Windows and paste it on the Mac, then copy it back.

### 5. Reload mid-session, Windows → Windows

Also the page's first Windows to Windows demo.

- **Setup:** Chrome or Edge on one Windows PC, connected to another, with a
  document open and half a sentence typed.
- **Steps:**
  1. Type a few words.
  2. Reload the page.
  3. Wait for the desktop to return, then finish the sentence.
- **Must show:** the browser's reload button being pressed, and the session
  returning without the picker. The browser has 60 seconds to reattach.
- **Title:** Windows → Windows, reloading the page
- **Caption:** Reload the browser in the middle of a session and carry on where
  you left off.

### 6. Android → Linux (wlshare)

The second Linux demo, and the first from a phone.

- **Setup:** Chrome on Android, connected to a headless sway or labwc desktop
  running wlshare. Leave the picture on _Adaptive_ and the size at its default: a
  phone isn't offered a size that follows the window.
- **Steps:**
  1. Open a terminal and run a short command from the soft keyboard.
  2. Pinch to zoom in on the output, then scroll it with two fingers.
  3. Zoom out and open a second window.
- **Must show:** the bar or panel that makes it recognizable as Linux.
- **Title:** Android → Linux (wlshare)
- **Caption:** Run a command in a terminal on sway from Chrome on Android. (Name
  the compositor you used.)

### 7. iPad → Mac

- **Setup:** Safari on the iPad, held sideways, connected to the Mac in High
  Performance mode at _This screen's size_. Rotating won't change the desktop.
- **Steps:**
  1. Open Safari on the Mac and scroll a long page with two fingers.
  2. Pinch to zoom in on the text, then out.
  3. Open the soft keyboard, then press its Super key, which the Mac takes as ⌘,
     and Space to open Spotlight.
  4. Type an app's name and open it.
- **Must show:** sharp text at the iPad's density. Safari may halve this
  picture's color detail, so avoid small colored text.
- **Title:** iPad → Mac at Retina/HiDPI density
- **Caption:** Scroll, zoom and open an app with Spotlight on a Mac from an iPad.

### 8. Installed app window, Mac → Mac

- **Setup:** in Chrome on the Mac, choose ⋮ → _Cast, save and share_ → _Install
  page as app_. Connect to a second Mac in High Performance mode with Safari
  open. With no second Mac, connect to Windows with _Mac key override: on_, and
  the same keys arrive as Ctrl+T and Ctrl+W.
- **Steps:**
  1. Show the app window without tabs or an address bar.
  2. Press ⌘T twice to open tabs in the remote Safari.
  3. Press ⌘W twice to close them.
- **Must show:** tabs opening and closing on the remote while the local window
  stays open. The keys can't be seen, so the caption has to name them.
- **Title:** Mac → Mac in an installed app window
- **Caption:** Install zDesk as an app from Chrome, and ⌘T and ⌘W open and close
  tabs on the remote Mac.

### 9. Set up with zdesk tui

`windows-to-mac-one-display` starts an existing instance. No demo creates one.

- **Setup:** zDesk installed on a Windows PC or a Mac, with no `demo` instance.
  Use a large terminal font. Have a Windows target ready with a throwaway
  account, since its address and username will be on screen.
- **Steps:**
  1. Run `zdesk tui`.
  2. Press `n`, name the instance `demo` and add the target on the screens that
     follow.
  3. Press `s` to start it and `o` to open it in the browser.
  4. Sign in with the PIN the terminal shows, choose the target and _Start_.
- **Must show:** the terminal and then the desktop, in one take if possible. Cut
  any long waits.
- **Title:** From zdesk tui to a Windows desktop
- **Caption:** Create a local gateway in the terminal, add a desktop and open it
  in the browser.

## Publishing a recording

Keep the original outside the repository. Name the site's copy after the demo's
`id`, for example `android-to-windows`.

1. **Trim and encode.** `-ss` and `-to` are the start and end in seconds. For a
   recording with sound, replace `-an` with `-c:a aac -b:a 128k`.

   ```bash
   ffmpeg -ss 2 -to 47 -i original.mp4 \
     -vf fps=30,scale=out_range=tv,format=yuv420p \
     -c:v libx264 -preset slow -crf 28 -movflags +faststart -an \
     public/videos/android-to-windows.mp4
   ```

   Keep it under about 10 MB, like the others. If it is larger, trim it or raise
   `-crf` a little. Check that small text is still readable.

2. **Make the poster.** Pick a moment that shows both the device and the remote
   desktop. Use a width of 590 for a phone, 1280 for anything else.

   ```bash
   ffmpeg -ss 12 -i public/videos/android-to-windows.mp4 -frames:v 1 \
     -vf scale=590:-2 -q:v 3 public/videos/android-to-windows.jpg
   ```

3. **Get its size and length** for the next step.

   ```bash
   ffprobe -v error -select_streams v -show_entries stream=width,height:format=duration -of default=nw=1 public/videos/android-to-windows.mp4
   ```

4. **Describe the sound,** if it has any, in `<video>.en.vtt`, `<video>.zh-CN.vtt`
   and `<video>.zh-TW.vtt` beside it.

5. **Add it to `demos` in `src/content.tsx`,** next to the others with the same
   `remote`. Put two phone recordings one after the other, so they share a row.
   Set `captions: true` only if it has the caption files.

6. **Add its title and caption** under the same `id` in all three languages, each
   Chinese one translated from the English.

7. **Check it.** Watch the whole published copy once more for anything private.
   Then run `npm run format`, `npm run typecheck`, `npm run lint` and
   `npm run build`, and look at `/demo` with `npm run preview`.
