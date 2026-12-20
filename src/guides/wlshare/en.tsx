import Flow from "../../Flow";
import { pagePath } from "../../content";
import ICON from "../icons";
import { type GuideText } from "../links";
import { Clip, Compare, Mark, Still, StillPair, Table, Tag } from "../visuals";
import { Mockup, MockupPair } from "../mockups";

const WLSHARE = "https://github.com/andrewtheguy/wlshare";
const RELEASES = `${WLSHARE}/releases`;
const wl = (path: string) => `${WLSHARE}/blob/main/${path}`;
const zdeskGuide = pagePath("en", "zdesk-guide");

const guide: GuideText = {
  intro: (
    <>
      Setting up and using <a href={pagePath("en", "wlshare")}>wlshare</a>, the
      VNC server zDesk reaches a Linux desktop through, on a wlroots compositor
      such as sway or labwc: what it needs, who may connect, connecting through
      zDesk or another VNC client, a desktop that is up at boot with nobody
      logged in, and what it carries. Every setting is in the annotated{" "}
      <a href={wl("wlshare.example.toml")}>
        <code>wlshare.example.toml</code>
      </a>
      , and how it works in{" "}
      <a href={wl("docs/architecture.md")}>Architecture</a>.
    </>
  ),
  sections: [
    {
      id: "what-it-needs",
      title: "What it needs",
      body: (
        <>
          <p>
            The wlshare daemon runs inside the Wayland session it shares, as the
            user who owns it, and speaks to the compositor through wlroots'
            public protocols. Any wlroots compositor that offers them is the
            same kind of peer:
          </p>
          <Table
            head={["Protocol", "For"]}
            rows={[
              [
                <code>wlr-screencopy</code>,
                "the picture, version 2 or later; required",
              ],
              [
                <>
                  <code>ext-image-copy-capture</code> and{" "}
                  <code>ext-image-capture-source</code>'s output source
                </>,
                "the pointer's image, captured apart from the picture; both required",
              ],
              [
                <code>xdg-output</code>,
                "where each output lies in the layout, which the pointer is aimed by; version 3, required",
              ],
              [
                <code>wl_output</code>,
                "each output's name, version 4; required: an output with no name cannot be shared",
              ],
              [
                <code>wlr-output-management</code>,
                "resizing and rescaling a headless output for the client",
              ],
              [
                <>virtual keyboard and pointer</>,
                "the client's keyboard and mouse",
              ],
              [<code>wlr-data-control</code>, "the clipboard, both ways"],
            ]}
          />
          <p>
            The pointer is never in the captured pixels: wlshare sends its image
            apart, at the output's density, and the client moves it without
            waiting for a frame. On a headless output that takes wlroots 0.19,
            the first whose headless backend keeps the cursor on a plane of its
            own; 0.18 paints it into the capture. The sound, the camera and the
            microphone go through PipeWire, which the package depends on.
          </p>
          <p>
            wlshare does the most with sway, because every command sway takes
            can also be sent while it runs, over its IPC: a client's second
            virtual display, which the mainstream Wayland protocols give no easy
            way to, comes from sway with nothing more to install. What wlshare
            uses sway for, with examples: <a href={wl("docs/sway.md")}>Sway</a>.
          </p>
          <Still
            name="wlshare-sway"
            caption={
              <>
                Sway through wlshare at a Mac's Retina density, in Chrome:{" "}
                <code>wlr-randr</code> reports the headless output at scale 2,
                and <code>wpctl</code> wlshare's own sink while the browser
                listens.
              </>
            }
          />
        </>
      ),
    },
    {
      id: "installing",
      title: "Installing",
      body: (
        <>
          <p className="warning">
            <strong>No backward compatibility.</strong> A wlshare release may
            change or remove a setting, a private extension's wire format or a
            feature, with nothing that reads the old form. Check{" "}
            <code>/usr/share/doc/wlshare/wlshare.example.toml</code> against
            your config when you upgrade.
          </p>
          <p>
            Debian trixie ships sway 1.10 and labwc 0.8.3 on wlroots 0.18, and
            wlshare's own signed APT repository has sway 1.11, labwc 0.9.7 and
            wlroots 0.19 rebuilt unchanged for trixie from Debian's packaging,
            for amd64 and arm64, and this is what needs each:
          </p>
          <Table
            head={["Package", "What needs it"]}
            rows={[
              [
                <>wlroots 0.19</>,
                "The cursor capture, ext-image-copy-capture, that wlshare does not start without, and the pointer kept out of a headless output's picture, which 0.18 paints into every capture. The wlshare package depends on it.",
              ],
              [
                <>sway 1.11, labwc 0.9.7</>,
                "The releases built against wlroots 0.19: trixie's sway 1.10 and labwc 0.8.3 link 0.18, which wlshare does not start on.",
              ],
            ]}
          />
          <p>Their versions sort above trixie's, so no pin is needed:</p>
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
sudo apt update && sudo apt install sway  # or labwc`}</code>
          </pre>
          <p>
            Ubuntu 26.04 (resolute) ships sway 1.11 and labwc 0.9.3 on wlroots
            0.19.2, which wlshare runs on as they are, so the repository has
            nothing for it: install sway or labwc from Ubuntu.
          </p>
          <p>
            wlshare's pointer is bound to no output and aimed over the whole
            layout, so a reload of sway's or labwc's configuration (
            <code>swaymsg reload</code>, <code>labwc --reconfigure</code>),
            which maps every pointer back to the output it names and so unbinds
            one made with an output, changes nothing for it, on trixie and
            Ubuntu 26.04 alike.
          </p>
          <p>
            The wlshare package itself is on its <a href={RELEASES}>releases</a>
            , not in the repository, one for each: <code>trixie</code> and{" "}
            <code>resolute</code>, each naming its own distribution's libraries.
            Put the version in place of <code>0.0.x</code>,{" "}
            <code>resolute</code> for <code>trixie</code> on Ubuntu 26.04, and{" "}
            <code>arm64</code> for <code>amd64</code> on an arm64 host:
          </p>
          <pre>
            <code>{`curl -fsSLO ${RELEASES}/download/v0.0.x/wlshare-trixie-amd64.deb
sudo apt install ./wlshare-trixie-amd64.deb`}</code>
          </pre>
          <p>
            It depends on <code>libwlroots-0.19</code>, which the repository
            above provides on trixie and Ubuntu ships itself, and on{" "}
            <code>pipewire</code>, <code>wireplumber</code> and{" "}
            <code>pipewire-pulse</code>. It recommends{" "}
            <code>xdg-desktop-portal-gtk</code>, for a browser on the desktop to
            find the client's camera, and <code>va-driver-all</code>, for the
            host's hardware H.264 encoder.
          </p>
          <p>
            The zDesk gateway and wlshare must speak the same version of
            wlshare's protocol, which <code>wlshare --version</code> names. A
            session against a wlshare of another version fails at connect,
            naming both; upgrade whichever is older. A release that changes
            nothing of the protocol keeps its version.
          </p>
        </>
      ),
    },
    {
      id: "running",
      title: "Running it",
      body: (
        <>
          <p>
            The configuration is one TOML file,{" "}
            <code>$XDG_CONFIG_HOME/wlshare/config.toml</code> by default, and an
            empty file takes every default. The package installs a systemd user
            unit, started with the graphical session once the session has handed{" "}
            <code>WAYLAND_DISPLAY</code> to the user manager:
          </p>
          <pre>
            <code>{`mkdir -p ~/.config/wlshare
cp /usr/share/doc/wlshare/wlshare.example.toml ~/.config/wlshare/config.toml
systemctl --user enable --now wlshare.service
journalctl --user -u wlshare -f`}</code>
          </pre>
          <p>
            By hand, name the session's socket:{" "}
            <code>WAYLAND_DISPLAY=wayland-1 wlshare</code>. It listens on{" "}
            <code>listen</code>, <code>127.0.0.1:5900</code> unless set, and
            shares the compositor's first output, or the one <code>output</code>{" "}
            names.
          </p>
          <p>
            One client is on the desktop at a time. A connection that finishes
            the handshake, login included, takes the desktop from whoever holds
            it, as Windows Remote Desktop does. The client it was taken from is
            disconnected without being told who took it; the daemon log records{" "}
            <code>client N took the desktop</code> against its connection
            number. The RFB shared flag changes nothing. So a client that died
            leaves nothing behind: connecting again takes the desktop back, with
            the keys and buttons the old one held released. The one exception is
            the holder's own second connection, which is shown another output
            (see <a href="#outputs">Outputs</a>).
          </p>
        </>
      ),
    },
    {
      id: "who-may-connect",
      title: "Who may connect",
      body: (
        <>
          <p>
            One setting, with three answers. Classic VncAuth is offered under
            none of them.
          </p>
          <Compare
            level={3}
            items={[
              {
                title: "Nobody asked",
                sub: "Neither table set.",
                rows: [
                  ["Login", <Mark value="no">none</Mark>],
                  ["Encrypted", <Mark value="no">no</Mark>],
                  [
                    "For",
                    <>
                      a <code>listen</code> on loopback, a VPN address or behind
                      an SSH tunnel
                    </>,
                  ],
                ],
              },
              {
                title: "The system login",
                sub: <code>[pam]</code>,
                rows: [
                  [
                    "Login",
                    "the username and password of the account wlshare runs as, checked by PAM",
                  ],
                  ["Encrypted", <Mark value="yes">RSA-AES</Mark>],
                  [
                    "For",
                    "a desktop whose account password is the way in, and can unlock its keyring",
                  ],
                ],
              },
              {
                title: "A password of its own",
                sub: <code>[password]</code>,
                rows: [
                  [
                    "Login",
                    "one password, checked against an Argon2 hash in the config",
                  ],
                  ["Encrypted", <Mark value="yes">RSA-AES</Mark>],
                  [
                    "For",
                    "a host where no system account's password should be the way in",
                  ],
                ],
              },
            ]}
          />
          <pre>
            <code>{`listen = "[::]:5900"

[pam]
# service = "wlshare"   # /etc/pam.d/wlshare, from the package`}</code>
          </pre>
          <p>
            Under <code>[pam]</code> any username but the account wlshare runs
            as is refused before PAM is asked anything, since the desktop behind
            the port is that one user's. For <code>[password]</code>,{" "}
            <code>wlshare hash-password</code> asks for the password and prints
            the hash to paste as <code>hash</code>; the password itself is never
            written down. Either way the server's RSA key is generated on first
            start beside the config, and its fingerprint is logged, for
            comparing with the one the client shows: the zDesk gateway logs the
            one it saw.
          </p>
          <h3 id="keyring">The keyring, unlocked by the login</h3>
          <p>
            A headless desktop started by systemd has no display manager to hand
            the login password to the keyring, so the login keyring stays locked
            until an application asks and someone answers a prompt. Under{" "}
            <code>[pam]</code> the password PAM has just checked can do it: a{" "}
            <code>pam_exec</code> line in <code>/etc/pam.d/wlshare</code>'s auth
            stack, after <code>common-auth</code>, passes it to a script that
            starts <code>gnome-keyring-daemon --login</code> and then{" "}
            <code>--start</code>, both halves of what{" "}
            <code>pam_gnome_keyring</code> would do, since wlshare opens no PAM
            session for its session hook to run in:
          </p>
          <pre>
            <code>{`@include common-auth
auth    optional    pam_exec.so expose_authtok quiet /usr/local/lib/wlshare/unlock-keyring
@include common-account`}</code>
          </pre>
          <p>
            Neither wlshare nor its package supplies that script; this is it:
          </p>
          <pre>
            <code>{`#!/bin/sh
# /usr/local/lib/wlshare/unlock-keyring: run by pam_exec from /etc/pam.d/wlshare
# with the password PAM has just checked on stdin. It starts the keyring daemon
# with it, both halves of what pam_gnome_keyring does, since wlshare opens no
# PAM session.
set -eu
XDG_RUNTIME_DIR="/run/user/$(id -u)"
DBUS_SESSION_BUS_ADDRESS="unix:path=$XDG_RUNTIME_DIR/bus"
export XDG_RUNTIME_DIR DBUS_SESSION_BUS_ADDRESS

# A daemon already holding the Secret Service: an earlier login unlocked it.
owner=$(busctl --user list --no-legend 2>/dev/null |
    awk '$1 == "org.freedesktop.secrets" && $2 != "-" { print $2 }')
[ -z "$owner" ] || exit 0

# In a scope of its own, so that restarting wlshare does not take it down.
systemd-run --user --scope --quiet --collect --unit=gnome-keyring-login \\
    /usr/bin/gnome-keyring-daemon --daemonize --login --components=pkcs11,secrets

# --start only once that daemon listens, or it starts a second one.
i=0
while [ ! -S "$XDG_RUNTIME_DIR/keyring/control" ] && [ "$i" -lt 50 ]; do
    i=$((i + 1)); sleep 0.1
done
[ -S "$XDG_RUNTIME_DIR/keyring/control" ] || exit 0
exec /usr/bin/gnome-keyring-daemon --start >/dev/null 2>&1`}</code>
          </pre>
          <p>
            Install it where the line names it, with the keyring's packages, and
            mask the daemon's activation:
          </p>
          <pre>
            <code>{`sudo apt install gnome-keyring libpam-gnome-keyring
sudo install -D -m 755 unlock-keyring /usr/local/lib/wlshare/unlock-keyring
systemctl --user mask gnome-keyring-daemon.socket gnome-keyring-daemon.service`}</code>
          </pre>
          <p>
            <code>optional</code>, so a keyring that will not open costs a
            prompt inside the session, never the VNC login. Mask{" "}
            <code>gnome-keyring-daemon.socket</code> and <code>.service</code>,
            so no daemon started by activation owns the Secret Service before
            the one holding the password. Change the account's password with{" "}
            <code>passwd</code>, which re-encrypts the keyring through PAM; a
            hash written into <code>/etc/shadow</code> any other way leaves the
            keyring under the old one.
          </p>
        </>
      ),
    },
    {
      id: "through-zdesk",
      title: "Connecting through zDesk",
      body: (
        <>
          <p>
            zDesk reaches wlshare as a <code>vnc</code> target with{" "}
            <code>subtype = "wlshare"</code>, which makes the gateway ask for
            wlshare's density, outputs, pictures, sound, camera and microphone:
          </p>
          <pre>
            <code>{`[[targets]]
name = "wayland"
protocol = "vnc"
subtype = "wlshare"
host = "192.0.2.12"
username = "me"          # leave out under [password]
password_ref = "wayland"
# virtual_displays = 2   # on sway, a second headless output`}</code>
          </pre>
          <Mockup
            name="wlshare-picker"
            locale="en"
            caption={
              <>
                The picker on a <code>wlshare</code> target: the size following
                the window, sound as Opus or FLAC, the camera and microphone,
                and wlshare's pictures in their two kinds, <em>Adaptive</em>{" "}
                chosen and its <em>Video</em> under it.
              </>
            }
          />
          <p>
            See <a href={`${zdeskGuide}#wlshare`}>wlshare</a> in the zDesk guide
            for what a session is started with.
          </p>
          <p>
            Without zDesk, another VNC client can connect as a fallback: see{" "}
            <a href="#vnc-client">Connecting with a VNC client</a>.
          </p>
        </>
      ),
    },
    {
      id: "headless",
      title: "A headless desktop, up at boot",
      body: (
        <>
          <p>
            wlroots' headless backend drives no display and opens no input
            device, so the compositor needs no seat and no logind session: it
            can be a systemd user service, and with lingering it comes up at
            boot with nobody logged in. It makes one output,{" "}
            <code>HEADLESS-1</code>, which wlshare shares and resizes for each
            client. This is how the demo's sway and LXQt desktops run.
          </p>
          <Flow
            stages={[
              {
                icon: ICON.terminal,
                title: "The user manager",
                body: (
                  <p>
                    Started at boot by <code>loginctl enable-linger</code>, and
                    starts the compositor's unit
                  </p>
                ),
              },
              {
                icon: ICON.monitor,
                title: "The compositor",
                body: (
                  <p>
                    sway or labwc with <code>WLR_BACKENDS=headless</code>; once
                    its socket exists it starts its session target
                  </p>
                ),
              },
              {
                icon: ICON.gateway,
                title: "wlshare",
                body: (
                  <p>
                    <code>wlshare.service</code>, wanted by{" "}
                    <code>graphical-session.target</code>, which the session
                    target binds to
                  </p>
                ),
              },
            ]}
            hops={["at boot, lingering", "with the session"]}
          />
          <pre>
            <code>{`# ~/.config/systemd/user/sway-headless.service
[Unit]
Description=sway (headless)
After=dbus.socket

[Service]
Environment=WLR_BACKENDS=headless
Environment=WLR_LIBINPUT_NO_DEVICES=1
ExecStart=/usr/bin/sway
# graphical-session.target is what wlshare is reached through: stop it with the compositor
ExecStopPost=-/usr/bin/systemctl --user stop graphical-session.target
Restart=on-failure

[Install]
WantedBy=default.target`}</code>
          </pre>
          <pre>
            <code>{`# ~/.config/systemd/user/sway-session.target
[Unit]
Description=sway session
BindsTo=graphical-session.target`}</code>
          </pre>
          <p>
            The compositor hands its environment to the user manager and starts
            the target once its socket exists, at the end of sway's config:
          </p>
          <pre>
            <code>{`exec systemctl --user import-environment WAYLAND_DISPLAY SWAYSOCK XDG_CURRENT_DESKTOP \\
    && systemctl --user start sway-session.target`}</code>
          </pre>
          <p>
            labwc runs <code>~/.config/labwc/autostart</code> with{" "}
            <code>sh</code> once its socket exists, so there the two commands go
            without sway's <code>exec</code>, which in a shell script would
            replace the script before the target starts. Its unit and target are
            sway's with labwc in place of sway:{" "}
            <code>labwc-headless.service</code> running{" "}
            <code>/usr/bin/labwc</code>, and <code>labwc-session.target</code>.
          </p>
          <pre>
            <code>{`# ~/.config/labwc/autostart
wlr-randr --output HEADLESS-1 --pos 0,0
systemctl --user import-environment WAYLAND_DISPLAY XDG_CURRENT_DESKTOP \\
    && systemctl --user start labwc-session.target`}</code>
          </pre>
          <pre>
            <code>{`loginctl enable-linger "$USER"
systemctl --user daemon-reload
systemctl --user enable --now sway-headless.service wlshare.service   # labwc-headless.service on labwc`}</code>
          </pre>
          <p>
            Stopping only the session target on the way out would leave wlshare
            restarting against a compositor that is gone, which is why the
            compositor's unit stops <code>graphical-session.target</code>{" "}
            itself. Pin <code>HEADLESS-1</code> at the origin, so another output
            lands to its right: on sway with{" "}
            <code>output HEADLESS-1 position 0 0</code> in its config, where
            wlshare has sway make the output for a second display; on labwc,
            whose config places no outputs, with <code>wlr-randr</code> in the
            autostart above, a second display being an output that{" "}
            <code>WLR_HEADLESS_OUTPUTS=2</code> in its unit asks for.
          </p>
          <Still
            name="wlshare-lxqt"
            caption={
              <>
                LXQt on labwc, a stacking compositor, headless under the user
                manager and through the same wlshare, at scale 2.
              </>
            }
          />
        </>
      ),
    },
    {
      id: "outputs",
      title: "Outputs",
      body: (
        <>
          <p>
            Each connection shows one output; outputs are never joined into one
            framebuffer. A client that asks, as zDesk does, is sent the list of
            the session's outputs and switches among them, and the same client's
            second connection is shown another output beside the first, with its
            own size and density: two at once, and no more. A plain VNC client
            sees one, <code>output</code> or the one the last client chose.
          </p>
          <p>
            Only a <code>HEADLESS-*</code> output is resized or rescaled for a
            client; a monitor keeps its modes. <code>output</code> names a
            preference, not a requirement: while the compositor has no output of
            that name another is shared, and the desktop moves to it when it
            appears.
          </p>
          <h3 id="virtual-displays">
            Two virtual displays <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            A client may ask for one virtual display or two, as an RDP client
            asks a Windows host for its monitors. On sway wlshare makes and
            unplugs headless outputs through sway's IPC, found in{" "}
            <code>SWAYSOCK</code>, until there are that many, with nothing to
            configure: a zDesk target with <code>virtual_displays = 2</code> is
            given a second, and the next session asking for one has it
            unplugged. On another compositor the outputs are what the compositor
            has.
          </p>
          <Clip
            name="wlshare-two-outputs"
            caption={
              <>
                Two outputs of a headless sway in two Chromium windows, each its
                own output's size: a video moved to the second output with{" "}
                <kbd>$mod</kbd>+<kbd>Shift</kbd>+<kbd>→</kbd> and back.
              </>
            }
          />
        </>
      ),
    },
    {
      id: "at-the-console",
      title: "A desktop at the console too",
      body: (
        <>
          <p>
            A desktop on a real monitor can be handed to a client as a headless
            output of its own size and density, with the monitors dark while it
            is watched from elsewhere and back when it is left. The daemon says
            whether a client is on the desktop on <code>state_socket</code>, and{" "}
            <code>wlshare watch</code> follows that from a process of its own
            and runs a command for each:
          </p>
          <pre>
            <code>{`# config.toml
output = "HEADLESS-1"
state_socket = "wlshare/state.sock"
output_wait_secs = 5`}</code>
          </pre>
          <pre>
            <code>{`wlshare watch \\
    --held "swaymsg 'output HEADLESS-1 enable, output DP-1 disable'" \\
    --free "swaymsg 'output DP-1 enable, output HEADLESS-1 disable'"`}</code>
          </pre>
          <ul>
            <li>
              <code>--held</code> runs when a client takes the desktop, and{" "}
              <code>--free</code> when nobody has held it for{" "}
              <code>--free-after-secs</code> (5), so neither runs for a client
              that reconnects inside the wait. A takeover is not a change.
            </li>
            <li>
              sway moves a disabled output's workspaces to an enabled one, so
              the windows follow onto the headless output. With{" "}
              <code>output_wait_secs</code> the client taking the desktop waits
              for <code>HEADLESS-1</code> to be enabled, and starts on it rather
              than on the monitor.
            </li>
            <li>
              The socket closes when the daemon goes, however it went, and the
              watcher reads that as the desktop left: a wlshare killed with a
              client on the desktop still gives the monitors back. The watcher
              runs the command for where the desktop stands whenever it starts,
              so both must be safe to run twice.
            </li>
            <li>
              Create <code>HEADLESS-1</code> at session start (
              <code>swaymsg create_output</code>) where no monitor is adjacent,
              far to the left of them, so the pointer cannot wander onto it from
              the console.
            </li>
          </ul>
          <p>
            A desktop left dark comes back from a console or over SSH, with{" "}
            <code>SWAYSOCK</code> set: <code>swaymsg 'output * enable'</code>.
            Run the watcher as a user unit beside wlshare's, part of{" "}
            <code>graphical-session.target</code>, so it starts and stops with
            the session.
          </p>
        </>
      ),
    },
    {
      id: "sound-camera-microphone",
      title: "Sound, camera and microphone",
      body: (
        <>
          <p>
            Always on, with nothing to configure: a client asks for each, and
            zDesk does in a session started with them.
          </p>
          <Table
            head={["Device", "On the desktop", "While"]}
            rows={[
              [
                "Sound",
                <>
                  a PipeWire sink, <em>wlshare remote audio</em>, made the
                  default; its monitor sent as FLAC or Opus, whichever the
                  client asked for
                </>,
                "a client listens",
              ],
              [
                "Camera",
                <>
                  a PipeWire video source, <em>wlshare remote camera</em>, from
                  the client's H.264, decoded with the system's libavcodec
                </>,
                "an application has it open",
              ],
              [
                "Microphone",
                <>
                  a PipeWire audio source, <em>wlshare remote microphone</em>,
                  from the client's 16-bit PCM
                </>,
                "an application records",
              ],
            ]}
          />
          <p>
            While a client listens, every stream that follows the default plays
            into wlshare's sink and is silent on the host; an application pinned
            to a sink of the host's is still heard there. When the last listener
            goes, the sink goes and the host's own is the default again. A
            headless desktop needs no sound card.
          </p>
          <p>
            A browser on the desktop reaches the camera through{" "}
            <code>xdg-desktop-portal</code>'s Camera interface, offered only
            beside a backend that implements Access, such as{" "}
            <code>xdg-desktop-portal-gtk</code>;{" "}
            <code>xdg-desktop-portal-wlr</code> alone does not. Chrome also
            needs <code>chrome://flags/#enable-webrtc-pipewire-camera</code>. An
            application that opens <code>/dev/video*</code> directly does not
            see it. The microphone needs neither: it is an ordinary PipeWire
            source.
          </p>
        </>
      ),
    },
    {
      id: "keyboard",
      title: "The keyboard",
      body: (
        <>
          <p>
            The client sends keysyms, which wlshare turns into keycodes through
            the keymap it uploads to the compositor as the virtual keyboard's,
            so that keymap is also what the session types under. A custom layout
            goes under <code>[xkb]</code>, with{" "}
            <code>XKB_CONFIG_EXTRA_PATH</code> in the unit's environment naming
            the directory that holds it:
          </p>
          <pre>
            <code>{`[xkb]
layout = "swayvnc"`}</code>
          </pre>
          <pre>
            <code>{`systemctl --user edit wlshare.service
# [Service]
# Environment=XKB_CONFIG_EXTRA_PATH=/etc/xkb`}</code>
          </pre>
          <p>
            Each key must keep its keysym and only gain an action, since the
            incoming keysyms are looked up in the same keymap. That is how
            sway's modifier is moved to Right Alt for a remote desktop: a layout
            rather than an <code>xkb_options</code> line, which sway ignores for
            a virtual keyboard. A lock key cannot be the modifier: Caps Lock
            latches the client's own lock before anything is sent.
          </p>
          <p>
            The layout need not be the client's. zDesk sends what the browser's
            own layout typed; wlshare presses Shift or AltGr around a
            character's key as its keymap needs, and types a character the
            keymap has no key for on a spare key it binds to it, so a Czech
            browser types ě on a US session.
          </p>
        </>
      ),
    },
    {
      id: "the-picture",
      title: "The picture",
      body: (
        <>
          <p>
            To a client that asks, wlshare gives the density the framebuffer is
            drawn at, which standard RFB cannot. On a headless output, where the
            compositor offers wlr-output-management, it takes the client's
            density as the output's scale: a 2x browser gets a scale 2 output
            shown sharp at its true size. A monitor keeps the scale it is set
            to, so a 2x browser on a monitor at scale 1 gets a 1x desktop. A
            plain VNC client is sent the same pixels with no density, and shows
            them at 1x.
          </p>
          <StillPair
            items={[
              {
                name: "wlshare-sway",
                caption: (
                  <>
                    A zDesk session: the scale 2 output at 2x, whole in the
                    window.
                  </>
                ),
              },
              {
                name: "wlshare-plain-vnc",
                caption: (
                  <>
                    The same desktop as plain VNC, without{" "}
                    <code>subtype = "wlshare"</code>: its pixels at 1x, twice
                    the size, a quarter of it in the window.
                  </>
                ),
              },
            ]}
          />
          <p>
            Beside the standard Raw and ZRLE, a client that asks is sent one of
            wlshare's own pictures, which zDesk offers as its picker's Picture
            group (see{" "}
            <a href={`${zdeskGuide}#wlshare`}>wlshare in the zDesk guide</a>):
            its H.264 of the whole desktop, fitted to the link; that video at
            4:4:4, coded as H.264 in three planes, or as HEVC by an encoding
            agent on a Mac; lossless WebP tiles with a video stream for each
            region that moves; or lossless tiles, still or moving, what moves
            coded by a median predictor.
          </p>
          <p>
            The H.264, of the whole desktop or of a moving region, is the host's
            hardware encoder where VA-API finds one, and libx264 otherwise;{" "}
            <code>video_encoder = "prefer-software"</code> skips the hardware;
            <code>"prefer-hardware"</code>, the default, falls back to libx264
            where there is none. With an encoding agent enabled, all of it is
            coded on the agent instead, chosen the same way, and with none
            nothing is. The video at 4:4:4 is three streams, one for each of the
            picture's planes, each coded as the video is, by the encoder the
            video has. Where a driver has both of Intel's encoders, the startup
            probe tries the shader one ahead of the low-power one, since it
            sends fewer bytes for a closer picture; it asks either for its
            highest quality level, and logs what it found:
          </p>
          <pre>
            <code>{`journalctl --user -b -u wlshare | grep h264
# hardware H.264: /dev/dri/renderD128 through VA-API, its shader encoder`}</code>
          </pre>
          <p>
            A VM without a video encoder, such as one on VirGL, codes every
            frame in software: the larger the output, the more of the host's
            processor that takes. Experimentally, it can delegate its encoding
            to its host instead: see{" "}
            <a href="#encoding-agent">Delegating the encoding</a>.{" "}
            <code>max_fps</code>, 30 by default, caps the frames captured; the
            zDesk page draws at most 30.
          </p>
          <p>
            The WebP tiles send as video only what would cost more as lossless
            stills, so a spinner, a progress bar or a line of text that slides
            stays lossless while it moves. To see what is made a video,{" "}
            <code>motion_debug = true</code> has the zDesk page outline what
            moves in every region: magenta where its tiles kept changing, orange
            where one large change began it. The outline is drawn over the
            picture, around the pixels that changed, and is no part of it: the
            picture is the same with it as without. It goes when the region
            ends, a moment after it stops moving. Off by default.
          </p>
        </>
      ),
    },
    {
      id: "encoding-agent",
      title: "Delegating the encoding",
      body: (
        <>
          <p>
            <Tag kind="experimental">experimental</Tag> wlshare can delegate its
            encoding to another machine, which runs the encoding agent,{" "}
            <code>wlshare-enc-agent</code>: a machine with the GPU wlshare's
            lacks, or with processors to spare. This is for a wired link that is
            very fast, and above all for a virtual machine delegating to the
            host it runs on: the pictures cross a bridge inside the one machine,
            which no network card's speed holds back. Two wired machines on a
            LAN are the other case, gigabit or faster, wlshare packing the
            pictures on their way. It is not for Wi-Fi, a link between sites or
            the internet. The agent codes every picture wlshare would have, with
            the same encoders, chosen by the same <code>video_encoder</code>:
            H.264 by its hardware where it has some and by libx264 where it has
            none, and the video at 4:4:4 as an H.264 stream for each plane. An
            agent on a Mac with Apple silicon can code that 4:4:4 video as one
            HEVC stream instead, for a browser that takes it, the three planes
            being the fallback (see{" "}
            <a href="#encoding-agent-mac">A Mac and its Linux guest</a>).
          </p>
          <Flow
            stages={[
              {
                icon: ICON.monitor,
                title: "The guest",
                body: (
                  <p>
                    wlshare: sends the agent what changed of each picture,
                    packed
                  </p>
                ),
              },
              {
                icon: ICON.graphics,
                title: "The host",
                body: (
                  <p>
                    <code>wlshare-enc-agent</code>: codes it, on the GPU through
                    VA-API or by libx264, and sends the frame back
                  </p>
                ),
              },
            ]}
            hops={["the bridge between them"]}
          />
          <p>
            How fast the link has to be depends on what moves. Only what changed
            of a picture is sent, so a still desktop sends nothing and a typed
            letter a few kilobytes; a video filling the screen is the whole
            picture every frame. At 1920×1080 that is 3 MB a frame, about 750
            Mbit/s at 30 frames a second, and at 3840×2160 four times that, in
            H.264 at 4:2:0; a picture at 4:4:4 carries its colour whole, in
            H.264's three planes three times that as they are, and about 1.6
            times the 4:2:0 video's once both are packed. Packed, the video
            measured was about half of that or less; a picture whose samples are
            far from what their neighbours predict, as noise is, saves nothing
            and can be a little more.{" "}
            <a href="#encoding-agent-lan">Two wired machines</a> has the
            figures. Before choosing it:
          </p>
          <ul>
            <li>
              <strong>All or nothing, and no fallback.</strong> A wlshare set to
              an agent codes nothing itself, and one not set to it asks it for
              nothing. With the agent away, a session ends, and the next one
              tries the agent again.
            </li>
            <li>
              <strong>One wlshare an agent.</strong> An agent codes for one
              wlshare at a time: give each its own.
            </li>
            <li>
              <strong>In the clear.</strong> The key the two share proves each
              to the other and encrypts nothing, so the link between them is one
              you trust.
            </li>
            <li>
              <strong>The same release at both ends.</strong> An agent and a
              wlshare of different versions of their link refuse each other:
              upgrade the two together.
            </li>
          </ul>
          <h3 id="encoding-agent-vm">A virtual machine and its host</h3>
          <p>
            wlshare runs in the guest and the agent on the host. A container is
            the same as a guest, and a guest or container beside it that has the
            host's GPU passed in does for the host. The two reach each other
            over the bridge the hypervisor gave the guest, so both addresses are
            that bridge's: here the host is <code>192.168.1.20</code> on it and
            the guest <code>192.168.1.10</code>. Give the guest an address that
            stays, by a DHCP reservation or a static address, since the agent is
            told it.
          </p>
          <p>
            <strong>On the host</strong>, the agent codes with libx264, which
            its package brings. For H.264 on the GPU, it needs a VA-API H.264
            encoder and its driver: Intel's (<code>intel-media-va-driver</code>,
            or <code>intel-media-va-driver-non-free</code> for some chips) or
            Mesa's for AMD (<code>mesa-va-drivers</code>). A line with{" "}
            <code>VAEntrypointEncSlice</code> or{" "}
            <code>VAEntrypointEncSliceLP</code> beside an H.264 profile is an
            encoder the agent can use:
          </p>
          <pre>
            <code>{`sudo apt install vainfo
vainfo --display drm --device /dev/dri/renderD128 | grep H264`}</code>
          </pre>
          <p>
            The agent is a package of its own on wlshare's{" "}
            <a href={RELEASES}>releases</a> from 0.0.133 on, for the same suites
            and architectures as wlshare's, and the wlshare it codes for is
            0.0.133 or later too. It depends on libva and libx264, and brings
            nothing else of wlshare's, and installing it starts nothing:
          </p>
          <pre>
            <code>{`curl -fsSLO ${RELEASES}/download/v0.0.x/wlshare-enc-agent-trixie-amd64.deb
sudo apt install ./wlshare-enc-agent-trixie-amd64.deb`}</code>
          </pre>
          <p>
            Its unit reads two values from{" "}
            <code>/etc/default/wlshare-enc-agent</code>, both required:{" "}
            <code>LISTEN</code>, the host's address on the bridge and a port of
            your choosing, and <code>ALLOW</code>, where wlshare connects from,
            as CIDR blocks. Name the guest's own address, a <code>/32</code>,
            and not its network: the agent closes a connection from anywhere
            else without answering.
          </p>
          <pre>
            <code>{`# /etc/default/wlshare-enc-agent
LISTEN=192.168.1.20:5990
ALLOW=192.168.1.10/32`}</code>
          </pre>
          <pre>
            <code>{`sudo systemctl enable --now wlshare-enc-agent
journalctl -u wlshare-enc-agent
# hardware H.264: /dev/dri/renderD128 through VA-API, its shader encoder
# H.264 by that hardware for a daemon that prefers it and by libx264 at superfast for one that does not
# encoding agent on 192.168.1.20:5990, for a daemon at 192.168.1.10/32: experimental, the pictures in the clear
sudo cat /var/lib/wlshare-enc-agent/enc_agent.key`}</code>
          </pre>
          <p>
            The last line prints the key the agent generated on its first start,
            which the guest needs. Listening on the bridge's address, and not on{" "}
            <code>0.0.0.0</code>, keeps the port off the host's other networks;
            if the host runs a firewall, open the port on the bridge to the
            guest's address.
          </p>
          <p>
            <strong>In the guest</strong>, as the account wlshare runs as, save
            the key beside the configuration and name the agent in{" "}
            <code>config.toml</code>. <code>address</code> is the agent's own,
            what its <code>LISTEN</code> says, and <code>enabled</code> is
            required: <code>true</code> uses the agent, <code>false</code> keeps
            the table unused. <code>video_encoder</code> means the same with the
            agent as without, the agent choosing by it.
          </p>
          <pre>
            <code>{`install -m 600 /dev/stdin ~/.config/wlshare/enc_agent.key   # paste, then Ctrl-D`}</code>
          </pre>
          <pre>
            <code>{`[enc_agent]
enabled = true
address = "192.168.1.20:5990"`}</code>
          </pre>
          <pre>
            <code>{`systemctl --user restart wlshare
journalctl --user -b -u wlshare | grep h264
# H.264: the agent at 192.168.1.20:5990, experimental, by its hardware where it has some, libx264 where not`}</code>
          </pre>
          <p>
            With the agent not answering, wlshare starts all the same and logs a
            warning that says why. Upgrading the agent's package restarts a
            running agent, which ends the sessions it was coding for; removing
            it stops the agent, and <code>apt purge</code> removes the key as
            well.
          </p>
          <h3 id="encoding-agent-shared-memory">
            Shared memory with the guest
          </h3>
          <p>
            From 0.0.135 on, a QEMU guest, Proxmox's among them, can share
            memory with an agent on its host, or in a container there, and not
            send it the pictures at all: wlshare writes what changed of each
            picture into memory the agent maps too, which takes a little over a
            third off the processor time a frame costs the host, the conversion
            of each picture included. The memory is QEMU's{" "}
            <code>ivshmem-plain</code> device: <code>shared_memory</code> in the{" "}
            <code>[enc_agent]</code> table names its memory in the guest, and
            the agent's <code>SHARED_MEMORY</code> the file behind it on the
            host. The guest boots without Secure Boot, and the file's
            permissions are what keep anyone else out of the pictures. From
            0.0.139 on, a stream the memory has no room for is refused, where it
            used to be sent over the network: the desktop's video stream then
            ends its session, and so does a tiles session's H.264 region for
            motion it found, while a region for a change that comes all at once
            is sent as still tiles instead. 64 MiB holds twenty 1920×1080
            pictures or five 3840×2160 ones. From 0.0.143 a session at 4:4:4 has
            three of them for its video, one a plane, so two 3840×2160 displays
            in it want 128 MiB.{" "}
            <a href={wl("docs/enc-agent.md#shared-memory-with-the-guest")}>
              Shared memory with the guest
            </a>{" "}
            has the steps, Proxmox's included.
          </p>
          <h3 id="encoding-agent-mac">A Mac and its Linux guest</h3>
          <p>
            From 0.0.146 on, a Mac with Apple silicon and macOS 15 or later runs
            the agent too, for wlshare in a Linux guest on it (UTM, Parallels,
            VMware Fusion): H.264 by the Mac's hardware encoder, through
            VideoToolbox, where <code>video_encoder</code> prefers the hardware,
            and by libx264 where it prefers software. A moving region's stream
            in the lossless tiles is libx264's either way: its size follows what
            moves, and VideoToolbox refuses some of the shapes it can be. It
            takes the pictures over the bridge alone, shared memory being
            Linux's, so the guest's <code>[enc_agent]</code> table has no{" "}
            <code>shared_memory</code>. From 0.0.147 on, it codes the video at
            4:4:4 as HEVC by that hardware, one stream of the whole picture in
            place of three planes of H.264, for a browser that decodes HEVC at
            4:4:4: Chrome, Edge or Firefox on a desktop, natively or through the
            gateway's software decoder. Safari is sent the three planes, since
            it shows HEVC at 4:4:4 with the colour of every four pixels shared,
            and so is every browser under <code>"prefer-software"</code> or on a
            desktop of more than about 35.6 million pixels (HEVC's level 6.2).
            It is best effort: the three planes are the picture that works
            everywhere. The release's{" "}
            <code>wlshare-enc-agent-macos-arm64.tar.gz</code> holds the agent
            and a launchd agent that starts it at login; it links libx264 from
            Homebrew. Under UTM's shared network the Mac is{" "}
            <code>192.168.64.1</code> on the bridge and the guest an address
            after it:
          </p>
          <pre>
            <code>{`brew install x264
curl -fsSLO ${RELEASES}/download/v0.0.x/wlshare-enc-agent-macos-arm64.tar.gz
tar xzf wlshare-enc-agent-macos-arm64.tar.gz
sudo install -m 755 wlshare-enc-agent-macos-arm64/wlshare-enc-agent /usr/local/bin/
wlshare-enc-agent --listen 192.168.64.1:5990 --allow 192.168.64.2/32
# hardware H.264: VideoToolbox
# hardware HEVC at 4:4:4: VideoToolbox
cat ~/.config/wlshare/enc_agent.key`}</code>
          </pre>
          <p>
            A copy downloaded in a browser is quarantined first: clear it with{" "}
            <code>xattr -d com.apple.quarantine wlshare-enc-agent</code>. The
            guest's side is as above, its <code>address</code> the Mac's.{" "}
            <a href={wl("docs/enc-agent.md#on-a-mac")}>On a Mac</a> has the
            launchd agent and the rest.
          </p>
          <h3 id="encoding-agent-lan">Two wired machines</h3>
          <p>
            The same steps, with the two machines' LAN addresses for{" "}
            <code>LISTEN</code>, <code>ALLOW</code> and <code>address</code>, on
            a wired LAN, gigabit or faster.
          </p>
          <p>
            wlshare packs each picture before it sends it, exactly, sample for
            sample, so a gigabit LAN does as well. From 0.0.139 on{" "}
            <code>compress</code> is on unless it is set off, where 0.0.137 and
            0.0.138 had it off unless it was set on. The video measured is about
            half of the bytes at 1920×1080 and under two fifths at 3840×2160,
            about 360 and 1120 Mbit/s at 30 frames a second, for one to two
            milliseconds of wlshare's processor a 1920×1080 picture, depending
            on the processor, and a little more of the agent's. How far a
            picture packs depends on what it shows: the further its samples are
            from what their neighbours predict, the less it packs. A gigabit
            link carries about 940 Mbit/s of pictures: at 30 frames a second
            that is any 1920×1080 video in H.264 at 4:2:0, and a 3840×2160 one
            that packs to 31% of its bytes or less, which the video measured is
            over, so a video that fills a 3840×2160 screen wants a faster link.
            A video whose packed bitrate is over what the link carries has its
            frame rate fall.
          </p>
          <p>
            Turn it off only where you are sure the link keeps up the pictures
            as they are, sustained and not only in bursts: 750 Mbit/s for that
            video at 1920×1080 and 3 Gbit/s at 3840×2160, and three times that
            at 4:4:4, in H.264's three planes. A guest's bridge to the host it
            runs on is one, where packing costs about 3 ms of the host's
            processor a 1920×1080 frame, against 0.0.138 sending them as they
            are, and turned off 0.6 ms; sharing memory there, above, sends no
            pictures at all, only the coded frames back. Where in doubt, leave
            it on. The agent needs nothing set either way.{" "}
            <a href={wl("docs/enc-agent.md#turning-it-off")}>Turning it off</a>{" "}
            has the figures.
          </p>
          <pre>
            <code>{`[enc_agent]
enabled = true
address = "192.168.1.20:5990"
compress = false`}</code>
          </pre>
          <h3 id="encoding-agent-trouble">When it does not work</h3>
          <Table
            head={["The log says", "What it means"]}
            rows={[
              [
                <>
                  agent: <code>no hardware H.264 encoder here</code>
                </>,
                <>
                  No VA-API H.264 encoder was found, or the agent's account
                  cannot open the render node, so the agent codes H.264 by
                  libx264. Where the host has a GPU, check <code>vainfo</code>{" "}
                  and the driver.
                </>,
              ],
              [
                <>
                  agent:{" "}
                  <code>
                    closed unanswered, being from nowhere this agent allows
                  </code>
                </>,
                <>
                  The connection came from an address <code>ALLOW</code> does
                  not hold. The line starts with the address the agent saw,
                  which is the one to allow.
                </>,
              ],
              [
                <>
                  agent: <code>its key is not this agent's</code>, or wlshare:{" "}
                  <code>its key is not this daemon's</code>
                </>,
                "The two key files differ. Copy the agent's again.",
              ],
              [
                <>
                  wlshare: <code>connecting: Connection refused</code>, or a
                  timeout
                </>,
                <>
                  Nothing listens at <code>address</code>: the agent is not
                  running, <code>LISTEN</code> is another address or port, or a
                  firewall is in the way.
                </>,
              ],
              [
                <>
                  wlshare: <code>not done within 5s</code>
                </>,
                "The agent stopped answering mid-stream, or the link is too slow for the pictures. The session ends.",
              ],
            ]}
          />
          <p>
            The rest, running the agent without its package among it, is in{" "}
            <a href={wl("docs/enc-agent.md")}>Setting up the encoding agent</a>,
            and how the link works in{" "}
            <a href={wl("docs/architecture.md#the-encoding-agent")}>
              Architecture
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "vnc-client",
      title: "Connecting with a VNC client",
      body: (
        <>
          <p>
            Where zDesk is not at hand, any other RFB 3.8 client that lists the
            Cursor pseudo-encoding and draws Raw rectangles can connect, at the
            output's own pixels and without sound. Cursor is required because
            the pointer is never in the framebuffer; a client that does not list
            wlshare's extensions is not sent them. TigerVNC's viewer, 1.13 or
            later, is one, since it speaks RSA-AES. Its <code>vncviewer</code>{" "}
            takes the port after two colons; after one, a display number counted
            from 5900:
          </p>
          <pre>
            <code>{`sudo apt install tigervnc-viewer   # Debian, Ubuntu
vncviewer 192.0.2.12::5900`}</code>
          </pre>
          <p>
            Under <code>[pam]</code> or <code>[password]</code> it first shows
            the server key's fingerprint, which should be the one wlshare logged
            when it started. It then asks for the account's username and
            password under <code>[pam]</code>, or for the password alone under{" "}
            <code>[password]</code>.
          </p>
          <MockupPair
            locale="en"
            items={[
              {
                name: "tigervnc-fingerprint",
                caption: (
                  <>
                    The fingerprint TigerVNC shows: the one wlshare logged when
                    it made its key.
                  </>
                ),
              },
              {
                name: "tigervnc-login",
                caption: (
                  <>
                    Under <code>[pam]</code>, the account's username and
                    password, asked once RSA-AES has encrypted the connection.
                  </>
                ),
              },
            ]}
          />
          <p>
            With neither table set, TigerVNC connects without asking anything,
            in the clear, so reach a <code>listen</code> on loopback through
            SSH. <code>-via</code> opens the tunnel and connects through it, and
            the host after it is named as the far end sees it, so{" "}
            <code>localhost</code> is the desktop's machine:
          </p>
          <pre>
            <code>{`vncviewer -via me@192.0.2.12 localhost::5900`}</code>
          </pre>
          <p>
            A client that offers only classic VncAuth finds no security type in
            common and is refused before any login: TigerVNC held to it reports{" "}
            <em>No matching security types</em>.
          </p>
          <p>
            Once in, TigerVNC asks for its window's size, and wlshare resizes a
            headless output to it at scale 1. The clipboard goes both ways. The
            client sees one output (see <a href="#outputs">Outputs</a>), and has
            no sound, camera or microphone. Like any client, it takes the
            desktop from whoever holds it once its login is done.
          </p>
          <Still
            name="wlshare-tigervnc"
            caption={
              <>
                TigerVNC on an X desktop, logged in under <code>[pam]</code>:
                sway's headless output resized to the viewer's window, 1520×940
                at scale 1, and wlshare's log naming the fingerprint the viewer
                showed.
              </>
            }
          />
        </>
      ),
    },
  ],
};

export default guide;
