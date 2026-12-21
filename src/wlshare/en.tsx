import { pagePath } from "../content";
import { Cards, Clip, Still, StillPair } from "../guides/visuals";
import type { WlshareText } from "./text";

const WLSHARE = "https://github.com/andrewtheguy/wlshare";
const guide = pagePath("en", "wlshare-guide");

const text: WlshareText = {
  title: "wlshare",
  description:
    "Share a Linux Wayland desktop with wlshare, a VNC server for sway, labwc and other wlroots compositors. Use zDesk for HiDPI scaling, audio and two displays.",
  tagline: "A VNC server for Linux desktops that use wlroots, built for zDesk.",
  intro: (
    <>
      Run wlshare inside your sway or labwc session. Connect through zDesk to
      hear desktop audio, use your browser’s camera and microphone or open a
      second display in another tab. wlshare is open source under the{" "}
      <a href={`${WLSHARE}/blob/main/LICENSE`}>MIT licence</a>.
    </>
  ),
  rolling: "wlshare uses rolling releases. Choose a version before installing.",
  packages: (
    <>
      wlshare needs wlroots 0.19 or later to capture the pointer. A
      distribution’s own wlroots 0.19 or later is enough, and Ubuntu 26.04
      includes it. On Debian trixie, install wlroots and the sway or labwc built
      on it from <a href="#install">wlshare’s APT repository</a>, which rebuilds
      them unchanged.
    </>
  ),
  heroCaption:
    "Video playing on a sway desktop in Chrome at the Mac’s Retina resolution.",
  demoHeading: "Demo",
  demoIntro:
    "A zDesk session in Chrome on a Mac. Watch the Linux desktop resize as the browser enters and leaves full screen.",
  features: [
    {
      icon: "size",
      title: "HiDPI scaling",
      body: (
        <>
          On compositors that support wlr-output-management, a headless display
          follows the browser window’s size and pixel density. Physical monitors
          keep their configured scale.
        </>
      ),
    },
    {
      icon: "picture",
      title: "Video and lossless modes",
      body: (
        <>
          Full-screen H.264 from the host’s hardware encoder or libx264 adapts
          to your connection. For sharper text, try 4:4:4 colour (alpha) with
          three H.264 streams or HEVC from a Mac encoding agent. On Wi-Fi, try
          lossless tiles with video for moving regions. On a wired network, try
          fully lossless tiles (experimental).
        </>
      ),
    },
    {
      icon: "sound",
      title: "Desktop audio",
      body: (
        <>
          When you enable audio, wlshare becomes the default PipeWire output. It
          streams sound from apps using that output as Opus or lossless FLAC. A
          headless desktop needs no sound card.
        </>
      ),
    },
    {
      icon: "camera",
      title: "Camera and microphone (experimental)",
      body: (
        <>
          Share your camera and microphone with remote apps as PipeWire devices.
          The browser activates each device only while an app uses it.
        </>
      ),
    },
    {
      icon: "displays",
      title: "Two displays (beta)",
      body: (
        <>
          Choose which display to share. A second connection shows another
          display beside the first, and zDesk opens it in a separate tab. If you
          request two virtual displays on sway, wlshare creates a second
          headless output.
        </>
      ),
    },
    {
      icon: "lock",
      title: "Two ways to sign in",
      body: (
        <>
          Use your system account through PAM or set a separate password stored
          as an Argon2 hash. Both options use RSA-AES. wlshare doesn’t support
          classic VncAuth, which cuts passwords to eight characters and leaves
          the session unencrypted.
        </>
      ),
    },
    {
      icon: "monitor",
      title: "With or without a monitor",
      body: (
        <>
          Use sway, labwc or another compositor that supports the{" "}
          <a href={`${guide}#what-it-needs`}>required wlroots protocols</a>,
          headless or on a monitor. The client draws the pointer separately from
          the desktop image.
        </>
      ),
    },
    {
      icon: "key",
      title: "One client at a time",
      body: (
        <>
          A new connection that signs in takes over the desktop and disconnects
          the previous client. If your client crashes, reconnect to regain
          control.
        </>
      ),
    },
  ],
  sections: [
    {
      id: "where-it-runs",
      title: "Desktop setups",
      body: (
        <>
          <Cards
            items={[
              {
                title: "Start at boot",
                body: (
                  <>
                    Enable lingering and run sway or labwc as a systemd user
                    service. The desktop and wlshare can then start before
                    anyone signs in.{" "}
                    <a href={`${guide}#headless`}>Set up a headless desktop</a>
                  </>
                ),
              },
              {
                title: "Switch between local and remote use",
                body: (
                  <>
                    Configure <code>wlshare watch</code> to turn off physical
                    monitors and move windows to a virtual display when you
                    connect and restore them when you disconnect.{" "}
                    <a href={`${guide}#at-the-console`}>Configure the switch</a>
                  </>
                ),
              },
              {
                title: "LXQt on labwc",
                body: (
                  <>
                    Run LXQt on labwc for a desktop with overlapping windows, a
                    panel, an application menu and a file manager.
                  </>
                ),
              },
              {
                title: "Unlock the login keyring",
                body: (
                  <>
                    On a headless desktop, you can configure PAM to unlock the
                    keyring when you sign in with your system password.{" "}
                    <a href={`${guide}#keyring`}>Set up keyring access</a>
                  </>
                ),
              },
              {
                title: "Several desktops, one gateway",
                body: (
                  <>
                    Add each Linux desktop as a target alongside Windows and Mac
                    computers. The same zDesk gateway can run in a container or
                    a Kubernetes pod.
                  </>
                ),
              },
            ]}
          />
          <Still
            name="wlshare-lxqt"
            caption="LXQt on labwc in Chrome at 2× scale, with a file manager and terminal open."
          />
        </>
      ),
    },
    {
      id: "through-zdesk",
      title: "Through zDesk",
      body: (
        <>
          <p>
            Set <code>subtype = "wlshare"</code> on the <code>vnc</code> target
            in zDesk to enable scaling, audio and display selection. Without it,
            zDesk uses standard VNC at 1× with no sound.
          </p>
          <StillPair
            items={[
              {
                name: "wlshare-sway",
                caption:
                  "With the wlshare subtype, the entire desktop fits in the window at 2×.",
              },
              {
                name: "wlshare-plain-vnc",
                caption:
                  "With standard VNC at 1×, only a quarter of the same desktop fits.",
              },
            ]}
          />
          <Clip
            name="wlshare-two-outputs"
            caption="Moving a video between two sway displays in separate Chromium windows."
          />
        </>
      ),
    },
    {
      id: "vnc-client",
      title: "With another VNC client",
      body: (
        <>
          <p>
            TigerVNC and other RFB 3.8 clients can display the desktop without
            audio, camera or microphone support. If you enable authentication,
            the client must support RSA-AES.{" "}
            <a href={`${guide}#vnc-client`}>Connect with TigerVNC</a>
          </p>
          <Still
            name="wlshare-tigervnc"
            caption="TigerVNC resizes the headless desktop to fit the viewer window at 1×."
          />
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            Choose the commands for your distribution (amd64 or arm64). Replace{" "}
            <code>0.0.x</code> with a{" "}
            <a href={`${WLSHARE}/releases`}>wlshare release number</a>. Both
            examples install sway. For labwc, replace <code>sway</code> with{" "}
            <code>labwc</code>.
          </p>
          <p>
            <strong>Debian trixie</strong> needs wlroots 0.19 from wlshare’s APT
            repository.
          </p>
          <pre>
            <code>{`sudo mkdir -p /etc/apt/keyrings
sudo curl -fsSL -o /etc/apt/keyrings/wlshare.gpg https://andrewtheguy.github.io/wlshare/wlshare.gpg
sudo tee /etc/apt/sources.list.d/wlshare.sources <<'EOF'
Types: deb
URIs: https://andrewtheguy.github.io/wlshare
Suites: trixie
Components: main
Signed-By: /etc/apt/keyrings/wlshare.gpg
EOF
sudo apt update && sudo apt install sway
curl -fsSLO ${WLSHARE}/releases/download/v0.0.x/wlshare-trixie-$(dpkg --print-architecture).deb
sudo apt install ./wlshare-trixie-$(dpkg --print-architecture).deb`}</code>
          </pre>
          <p>
            <strong>Ubuntu 26.04</strong> includes the required wlroots
            packages.
          </p>
          <pre>
            <code>{`sudo apt update && sudo apt install sway
curl -fsSLO ${WLSHARE}/releases/download/v0.0.x/wlshare-resolute-$(dpkg --print-architecture).deb
sudo apt install ./wlshare-resolute-$(dpkg --print-architecture).deb`}</code>
          </pre>
          <p>
            <strong>Start wlshare</strong> from a running sway or labwc session
            after the systemd user manager has received{" "}
            <code>WAYLAND_DISPLAY</code>. Installing a compositor alone won’t
            start a session, and without one wlshare exits before it listens. On
            a new or headless machine, follow the{" "}
            <a href={`${guide}#headless`}>headless setup instructions</a> first.
          </p>
          <pre>
            <code>{`systemctl --user enable --now wlshare.service`}</code>
          </pre>
          <p>
            By default, wlshare listens on <code>127.0.0.1:5900</code> without
            authentication. To connect from a gateway on another machine, see{" "}
            <a href={`${guide}#who-may-connect`}>access settings</a> and{" "}
            <a href={`${guide}#through-zdesk`}>zDesk target configuration</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
