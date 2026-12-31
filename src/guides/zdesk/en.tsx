import Flow from "../../Flow";
import { pagePath, REPO } from "../../content";
import ICON from "../icons";
import { repo, type GuideText } from "../links";
import {
  Clip,
  Compare,
  Groups,
  Keys,
  Mark,
  Options,
  Part,
  Routes,
  Still,
  Table,
  Tag,
  TwoDisplays,
} from "../visuals";
import { Mockup, MockupPair } from "../mockups";

const guide: GuideText = {
  intro: (
    <>
      After <a href={repo("docs/install.md")}>installing zDesk</a>, configure a
      target and connect from your browser. For all settings, see{" "}
      <a href={repo("zdesk.example.toml")}>
        <code>zdesk.example.toml</code>
      </a>
      . The <a href={repo("docs/architecture.md")}>architecture document</a>{" "}
      explains how the gateway works.
    </>
  ),
  sections: [
    {
      id: "the-client",
      title: "The client",
      body: (
        <>
          <p>
            The client is the page the gateway serves, compiled into the gateway
            binary. It needs:
          </p>
          <p>
            <strong>A secure context.</strong> The gateway speaks plain HTTP and
            has no TLS listener, so reach it on loopback (<code>localhost</code>
            , <code>127.0.0.1</code>, <code>[::1]</code>, any{" "}
            <code>.localhost</code> name) or through a TLS-terminating reverse
            proxy. A LAN address over plain <code>http://</code> is refused, by
            name.
          </p>
          <Routes
            routes={[
              {
                ok: true,
                title: "Loopback",
                body: (
                  <>
                    <code>localhost</code>, <code>127.0.0.1</code>,{" "}
                    <code>[::1]</code> or any <code>.localhost</code> name, on
                    the gateway's machine or through an SSH tunnel to its port
                  </>
                ),
              },
              {
                ok: true,
                title: "A TLS-terminating reverse proxy",
                body: "HTTPS of your own in front of the gateway",
              },
              {
                ok: false,
                title: (
                  <>
                    A LAN address over plain <code>http://</code>
                  </>
                ),
                body: "Refused, by name",
              },
            ]}
          />
          <p>
            A proxy can serve the gateway under a path of a site, such as{" "}
            <code>https://example.com/zdesk/</code>, rather than on an origin of
            its own: set <code>[server].base_path = "/zdesk"</code> and pass the
            path through unchanged, matched as a whole segment and
            case-sensitively (in Caddy,{" "}
            <code>@zdesk path_regexp ^/zdesk(/|$)</code> with{" "}
            <code>handle @zdesk</code>, not <code>handle_path</code>). The
            gateway then answers only under that path, so every path this guide
            gives, such as <code>/display/2</code>, is under it:{" "}
            <code>/zdesk/display/2</code>.
          </p>
          <p>
            A path is not a security boundary: anything else served on the same
            origin can call the gateway with your login. Share an origin only
            with sites you trust as much as the gateway, and give it an origin
            of its own otherwise.
          </p>
          <h3 id="proxy-login">Leaving the login to the proxy</h3>
          <p>
            A proxy that already signs you in, such as oauth2-proxy in front of
            Auth0, can take over the gateway's login, so you sign in once rather
            than twice. In place of <code>site_username</code> and{" "}
            <code>site_passwd_hash</code>,{" "}
            <code>[server].auth_secret_hash</code> keeps the SHA-256 of a secret
            the proxy adds to every request in its{" "}
            <code>Zdesk-Auth-Secret</code> header, encrypted under{" "}
            <code>[master]</code>, so the secret cannot be read back from the
            config. <code>zdesk password auth-secret -c zdesk.toml</code> makes
            the secret and prints the header line for the proxy, then the value
            for the config. The secret is printed this once and kept nowhere.
          </p>
          <pre>
            <code>{`Zdesk-Auth-Secret: …

[server]
auth_secret_hash = "$ZD;1;AES-256-GCM;…"
sign_out_url = "/oauth2/sign_out"`}</code>
          </pre>
          <p>
            <strong>Let one account through.</strong> The secret proves only
            that a request came through the proxy, not who signed in to it: the
            gateway lets in everyone the proxy lets through, with your desktops
            and their passwords. Set the proxy to admit your own account alone
            (in oauth2-proxy, <code>--authenticated-emails-file</code> naming
            only your address, and no <code>--email-domain</code>), and do not
            put the gateway behind a proxy that an organization's other users
            sign in to.
          </p>
          <p>
            The gateway then lets in nothing without the secret but{" "}
            <code>/api/health</code>, and nothing that did not reach the proxy
            over HTTPS. The proxy sets the header, replacing any a browser sent
            rather than adding to it, and says{" "}
            <code>X-Forwarded-Proto: https</code>. A page loaded over plain HTTP
            is sent to HTTPS, and anything else is refused. The page shows no
            login screen. <em>Log out</em> ends the session, then goes to{" "}
            <code>sign_out_url</code>, the proxy's own sign-out, when one is
            set; without it the proxy logs the page straight back in. In
            oauth2-proxy's alpha configuration the header is:
          </p>
          <pre>
            <code>{`injectRequestHeaders:
  - name: Zdesk-Auth-Secret
    values:
      - secretSource:
          fromFile: /run/secrets/zdesk_auth_secret`}</code>
          </pre>
          <p>
            The file holds the secret alone, as printed after{" "}
            <code>Zdesk-Auth-Secret: </code>, not the header line, and no
            newline after it. Provision it as any other secret, through a
            container or Kubernetes secret or a secret manager, readable by the
            proxy's account alone, rather than typing it into a shell, whose
            history would keep it.
          </p>
          <p>
            The secret reaches the gateway unencrypted, so the proxy reaches the
            gateway over loopback, its Unix socket or a private network. If the
            secret leaks, make a new one.
          </p>
          <p>
            <strong>WebCodecs</strong> for the pictures a remote sends as video:{" "}
            <code>VideoDecoder</code> for wlshare's H.264, a High Performance
            Mac's HEVC or H.264 and an RDP host's H.264. The page's compositor,
            which composes an RDP pipeline in <em>High quality</em> or{" "}
            <em>H.264 region</em> and wlshare's <em>Tiles</em>,{" "}
            <em>Fully lossless</em> and <em>Video 4:4:4</em>, needs WebGL 2 and
            a cross-origin isolated page instead (see{" "}
            <a href="#windows">Windows</a>). The client still starts without
            either, and the gateway's tiles and a Standard Mac's Adaptive
            picture work anywhere. Where the browser's decoder refuses a Mac's
            HEVC, the page can decode it itself, if the gateway serves the
            optional software decoder and the browser has WebCodecs, WebAssembly
            SIMD, WebGL 2 with Display P3 and a cross-origin isolated page.
          </p>
          <Groups
            groups={[
              {
                title: (
                  <>
                    Need <code>VideoDecoder</code>
                  </>
                ),
                items: [
                  "wlshare's H.264, at 4:4:4 too",
                  "A High Performance Mac's H.264, and its HEVC unless the page decodes it",
                  "An RDP host's H.264",
                ],
              },
              {
                title: "Need WebGL 2 and cross-origin isolation",
                items: [
                  "An RDP pipeline in High quality or H.264 region",
                  "wlshare's Tiles and Fully lossless",
                ],
              },
              {
                title: "Work in any browser",
                items: [
                  "The gateway's tiles",
                  "A Standard Mac's Adaptive picture",
                ],
              },
              {
                title: (
                  <>
                    Need <code>AudioDecoder</code>
                  </>
                ),
                items: [
                  "Opus",
                  "A Mac's AAC-ELD",
                  "FLAC, which Safari's decoder fails as of 27.2",
                ],
              },
            ]}
          />
          <p>
            The page asks the browser's decoder beforehand about the Mac's HEVC
            and the RDP host's H.264: the picker greys them, with the reason,
            where the decoder refuses them and, for the HEVC, the page cannot
            decode it either. It asks about wlshare's H.264 too, at the High
            profile wlshare codes: where the decoder refuses it, a{" "}
            <code>wlshare</code> target's <em>Video</em> and{" "}
            <em>Settles to lossless</em> are greyed, leaving its tiles, which
            the page decodes itself where it can compose. <em>Video 4:4:4</em>{" "}
            is wlshare's H.264 three times over, so it is greyed where the video
            is, and where the page has no WebGL 2 to put its planes together on;
            where wlshare codes it as HEVC on a Mac instead, it is asked for so
            only where the browser decodes that HEVC. The Mac's H.264 is not
            asked about: it is offered to every browser with{" "}
            <code>VideoDecoder</code> and greyed without one, and a decoder that
            refuses it says so in the session, by its error.{" "}
            <code>AudioDecoder</code> plays Opus, a Mac's AAC-ELD and FLAC; a
            browser without it (Safari 16.4 to 18) plays no sound, and a later
            Safari, whose <code>AudioDecoder</code> fails FLAC as of 27.2, plays
            Opus and the Mac's sound.
          </p>

          <h3>On a desktop, a phone or a tablet</h3>
          <p>
            For desktop use, install the page as an app in Chrome or Edge. An
            app window hands the page the key chords a normal tab keeps for
            itself (⌘W, ⌘T, ⌘N and the like). In a tab,{" "}
            <strong>Menu → Immersive full screen</strong> does the same and,
            where the browser grants it the Keyboard Lock, adds the keys no
            window is otherwise given, such as the Super key and Alt+Tab. A
            browser without Keyboard Lock offers a plain{" "}
            <strong>Full screen</strong> instead, and one that refuses the lock
            leaves those keys with the host.
          </p>
          <p>
            Each kind of target types in its own way. A <code>wlshare</code>{" "}
            target types the browser's own keyboard layout, whatever wlshare's
            is: AltGr and dead keys type as they do locally, and a Mac's Option
            types its ASCII characters, such as a German Mac's @, and is Alt
            otherwise. A Windows host types each key in its Windows session's
            layout: a session zDesk starts takes the layout set on the account,
            and one already signed in keeps its own, so a keyboard laid out
            unlike the remote's types the remote's characters. To type your own
            there, add your keyboard in the remote Windows' language settings
            and switch to it from the taskbar, or with Win+Space where the
            browser passes it on; this works in a session already signed in too.
            A Mac and a plain VNC server are sent the character a US keyboard
            has on each key. With the <strong>Mac key override</strong> on, a
            Mac's Command chords become Control chords by the letter the layout
            types, and then go out as the key's character on a{" "}
            <code>wlshare</code> target but as its place on the others: a German
            Mac's ⌘Z is Ctrl+Z on wlshare, but on a US Windows session it is
            Ctrl+Y, and a French Mac's ⌘Z is Ctrl+W there.
          </p>
          <p>
            The desktop is shown at 100%, never scaled to fit: a larger desktop
            scrolls, and in a session started with resize the window drives the
            remote's size instead. A phone or tablet fits to width and
            pinch-zooms, with fingers as a trackpad and a soft keyboard. On a
            phone or tablet, start an RDP host with <strong>Graphics</strong> on{" "}
            <em>H.264 full screen</em>, which takes the least memory (see{" "}
            <a href="#graphics">Graphics</a>), and leave a <code>wlshare</code>{" "}
            target's picture on <em>Adaptive</em>.
          </p>
          <Still
            name="ipad-soft-keyboard"
            caption="Safari on an iPad, fitted to width, with the soft keyboard's function, navigation and sticky modifier keys."
          />
          <p>
            An installed app has{" "}
            <strong>
              Window → Size to <em>width</em>×<em>height</em>
            </strong>
            , which resizes the local window to the remote desktop's size
            through{" "}
            <a href="https://developer.mozilla.org/en-US/docs/Web/API/Window/resizeTo">
              <code>window.resizeTo()</code>
            </a>
            . It resizes the local window and never scales or resizes the remote
            desktop. It works in installed Chrome and Edge app windows and is
            best-effort in other browsers; ordinary tabs cannot resize their
            window, and mobile browsers ignore the request.
          </p>
          <p>
            On macOS the window's rounded corners are masked over the page, so a
            window sized to the desktop loses the framebuffer's corner pixels.
            The radius is a system-wide setting; one point is square enough to
            see every pixel:
          </p>
          <pre>
            <code>defaults write -g NSConvolutionOverride1 -float 1</code>
          </pre>
          <p>
            Quit and reopen the browser app to pick it up.{" "}
            <code>defaults delete -g NSConvolutionOverride1</code> restores
            Apple's radius: 26 points on macOS 26, 10 before it.
          </p>

          <h3 id="language">Language</h3>
          <p>
            The page, the TUI and the command line's help are in English,
            Simplified Chinese or Traditional Chinese: <code>en</code>,{" "}
            <code>zh-CN</code> or <code>zh-TW</code>. None is taken from the
            browser or the system: each is set, and English is the default.
          </p>
          <Table
            head={["What", "Its language"]}
            rows={[
              [
                "A served gateway's page",
                <>
                  <code>[server].language</code> in its config, such as{" "}
                  <code>language = "zh-CN"</code>
                </>,
              ],
              [
                "The TUI, its landing and PIN pages, and every instance's page",
                <>
                  <code>language</code> in <code>tui.toml</code>, asked for on
                  the TUI's first start and changed with <kbd>L</kbd> (see{" "}
                  <a href="#local-instances">Local instances</a>)
                </>,
              ],
              [
                "The command line's help",
                <>
                  <code>--lang</code>, as in{" "}
                  <code>zdesk --lang zh-CN --help</code>
                </>,
              ],
            ]}
          />
          <p>
            An instance's config has no <code>[server]</code>, so no language of
            its own: its page takes the TUI's, from its next start after a
            change. <code>--lang</code> changes the help and nothing else; the
            English help's first line points Chinese readers to it.
          </p>
        </>
      ),
    },
    {
      id: "starting-a-session",
      title: "Starting a session",
      body: (
        <>
          <p>
            After login the page shows the target picker. Picking a target opens
            it, its options show under it, and Start connects with them. They
            are chosen per session, held for its life, and remembered by the
            browser per target; none is a config key.
          </p>
          <p>
            The picker lists each target by the <code>name</code> its config
            gives it: up to 32 characters, in English letters, digits, spaces
            and punctuation, or in Chinese, Japanese or Korean. An emoji or an
            accented letter in a name is refused.
          </p>
          <Mockup
            name="rdp-picker"
            locale="en"
            caption={
              <>
                The picker on an <code>rdp</code> target: the size following the
                window, sound as FLAC, and the pipeline always passed through
                and drawn High quality.
              </>
            }
          />
          <Options
            items={[
              {
                id: "size",
                icon: "size",
                title: "Size",
                body: "Keep one size, or follow the window",
              },
              {
                id: "sound",
                icon: "sound",
                title: "Sound",
                body: "Off, Opus or lossless FLAC",
              },
              {
                id: "passthrough",
                icon: "picture",
                title: "Passthrough",
                body: "The remote's own stream, or the gateway's tiles",
              },
              {
                id: "displays",
                icon: "displays",
                title: "Displays",
                body: "A Mac's screens, one at a time or combined",
              },
              {
                id: "graphics",
                icon: "graphics",
                title: "Graphics",
                body: "How an RDP host draws its pipeline",
              },
              {
                id: "devices",
                icon: "camera",
                title: "Camera and Microphone",
                body: "This browser's, offered to the remote",
              },
            ]}
          />
          <Table
            head={[
              "Target",
              "Window drives the size",
              "Sound",
              "Passthrough",
              "Graphics",
            ]}
            rows={[
              [
                <code>rdp</code>,
                <Mark value="yes">yes</Mark>,
                "off, Opus or FLAC",
                "the graphics pipeline, always passed",
                "High quality, H.264 full screen (beta) or H.264 region (alpha)",
              ],
              [
                <>
                  <code>rdp</code> with <code>egfx = false</code>
                </>,
                <Mark value="no">no</Mark>,
                "off, Opus or FLAC",
                <Mark value="none" />,
                <Mark value="none" />,
              ],
              [
                <code>vnc</code>,
                <Mark value="no">no</Mark>,
                "none",
                <Mark value="none" />,
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>, <code>wlshare</code>
                </>,
                <Mark value="yes">headless outputs only</Mark>,
                "off, Opus or FLAC",
                "adaptive, its video, at 4:2:0 or at 4:4:4 (alpha), or lossless, settling or fully (experimental), always passed",
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>, <code>ard</code>
                </>,
                <Mark value="no">no</Mark>,
                "none",
                "the Mac's Adaptive picture, passed, or none: the gateway's tiles of the Mac's Full quality",
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>, <code>ard</code> with{" "}
                  <code>virtual_display</code>
                </>,
                <Mark value="yes">yes</Mark>,
                "none",
                <>
                  as <code>ard</code>
                </>,
                <Mark value="none" />,
              ],
              [
                <>
                  <code>vnc</code>, <code>ard-high-performance</code>
                </>,
                <Mark value="yes">yes</Mark>,
                "always carried",
                "the Mac's HEVC, or its H.264 (beta), always passed",
                <Mark value="none" />,
              ],
            ]}
          />

          <Part id="size" icon="size">
            Size
          </Part>
          <p>
            A desktop either keeps one size or follows the window: the remote is
            asked to render at the window's size and the browser's density,
            rather than being scaled on the client. A kept size follows the
            browser's density too. Where a target that can be resized sets no
            size, a desktop browser is offered only <em>This window's size</em>{" "}
            and a tablet only <em>This screen's size</em>; the target's{" "}
            <code>size = "1920x1080"</code> puts that size beside it, chosen
            first. A phone is offered kept sizes only: the target's{" "}
            <code>size</code> beside the 1440×900 default, or the default alone
            where it sets none. A plain <code>vnc</code> target and{" "}
            <code>ard</code> on the Mac's physical displays are shown at the
            remote's own size and take no <code>size</code>. A monitor on
            wlshare keeps its own mode: only a headless output follows the
            window.
          </p>
          <p>
            A Windows desktop that follows the window opens at its size. Windows
            shrinks an open window, such as an Explorer one, that is too large
            for that desktop, so it can come up smaller in a small browser
            window.
          </p>

          <Part id="sound" icon="sound">
            Sound
          </Part>
          <p>
            Opus, or FLAC, which is lossless. A session started without sound
            asks the remote for none, so the host keeps playing where it did. In
            the session, Mute and Unmute change only whether this browser
            listens. A phone, a tablet and Safari start muted. A browser without{" "}
            <code>AudioDecoder</code> greys Sound. Safari's{" "}
            <code>AudioDecoder</code> fails FLAC as of 27.2: the page decodes a
            sample of FLAC beforehand and greys FLAC, with the reason, where
            that fails, so ticking Sound there takes Opus. On a High Performance
            Mac the menu's Audio button reads <em>Audio not supported</em> in a
            browser without <code>AudioDecoder</code>, and{" "}
            <em>AAC-ELD not supported</em> in one that cannot decode the Mac's
            AAC-ELD.
          </p>

          <Part id="passthrough" icon="picture">
            Passthrough
          </Part>
          <p>
            Sends the remote's own stream to the browser as it came instead of
            tiles coded by the gateway. A High Performance Mac's picture is
            always passed, and which stream is the choice: its HEVC, greyed
            where the browser cannot take it, or its H.264 (beta), which is
            offered to every browser with a <code>VideoDecoder</code> and needs
            no HEVC decoder in the page. On an <code>rdp</code> target with the
            pipeline on it is no choice: the picker says it is always passed,
            with no box to tick. A browser that cannot compose the pipeline
            starts the target under <em>H.264 full screen</em> where it decodes
            the host's H.264, and otherwise cannot start it. A passed RDP
            pipeline follows the browser's link: the Windows host draws fewer
            frames for a browser that falls behind, and under either H.264
            choice coarser ones too. A High Performance Mac's passed stream does
            not: the Mac sends at its own rate, little on a still screen and
            much with motion. A Standard Mac's passed Adaptive picture does, its
            connection read as the page paints.
          </p>
          <p>
            On an <code>ard</code> target the Picture group is{" "}
            <em>Apple's Adaptive, passed through</em>, the default, or{" "}
            <em>Full quality, lossless (beta)</em>.
          </p>
          <Compare
            items={[
              {
                title: "Apple's Adaptive",
                sub: "The default. The Mac's own 8×8 tiles, which this page decodes.",
                rows: [
                  ["Each change", "A coarse pass, then its refinement"],
                  [
                    "On a slower link",
                    "The same precision, fewer updates, refined once the screen is still",
                  ],
                  ["Lossless", <Mark value="no">never</Mark>],
                  ["Browser comes back", "Started over, not resumed"],
                ],
              },
              {
                title: "Full quality, lossless",
                tag: <Tag kind="beta">beta</Tag>,
                sub: "The Mac's lossless Full quality, which the gateway inflates and sends as lossless PNG tiles.",
                rows: [
                  ["Each change", "Exact at once"],
                  ["On a slower link", "Fewer updates, each lossless"],
                  ["Lossless", <Mark value="yes">always</Mark>],
                  ["Browser comes back", "Resumed"],
                ],
              },
            ]}
          />
          <p>
            Full quality costs many times the Adaptive picture's bytes: it is
            not recommended on a low-bandwidth link or a mobile device, nor for
            high motion, such as video, where large areas of the screen change
            often. It is beta, the Adaptive picture being the steadier one. A
            plain <code>vnc</code> target and an <code>rdp</code> one with{" "}
            <code>egfx = false</code> pass nothing, so their picture is no
            choice: the picker says it is <em>Lossless tiles</em>, the gateway's
            lossless PNG tiles, which the same applies to.
          </p>
          <p>
            On a <code>wlshare</code> target every picture is wlshare's own and
            passed through, which the labels leave unsaid. The Picture group is
            chosen kind first, and then a picture under the kind:{" "}
            <em>Adaptive</em>, fitted to the link and never lossless, is{" "}
            <em>Video</em>, the default, wlshare's H.264 of the whole desktop,{" "}
            or <em>Video 4:4:4 (alpha)</em>, that video with a colour sample for
            every pixel; <em>Lossless (requires high bandwidth)</em>, not
            recommended on a phone or tablet, is <em>Settles to lossless</em>,
            wlshare's own tiles, lossless once still, for which Wi-Fi or better
            is recommended, or <em>Fully lossless (experimental)</em>, every
            tile lossless as a Windows host draws under its Lossless policy, for
            which a wired connection is recommended: see{" "}
            <a href="#wlshare">wlshare</a>.
          </p>

          <Part id="displays" icon="displays">
            Displays
          </Part>
          <p>
            On an <code>ard</code> target sharing the Mac's physical screens:{" "}
            <em>One at a time</em> (beta), the default, starts on the main
            screen and offers the others in the display menu, in the picture
            chosen above; <em>Combined</em> (alpha) shows every screen at once,
            as Apple's viewer's Combined Display, and offers no single screen.
            Both take either picture chosen above, as Apple's viewer shows
            Combined Display in either quality. With Apple's Adaptive, the
            default, the Mac's own pixels of every screen are passed, and the
            browser decodes them and draws each screen at its size, a 2x screen
            down on a 1x browser and a 1x screen up on a 2x one, as Apple's
            viewer does. With Full quality, the Mac's Full quality is decoded,
            composed and sent as the gateway's tiles, following the browser's
            link as any picture coded here does; on a 1x browser a 2x screen is
            scaled down to 1x by the gateway, so it costs the link a quarter of
            its own pixels, and a 2x browser is sent the Mac's own pixels and
            draws a 1x screen up itself. Screen Sharing Standard's alone. See{" "}
            <a
              href={repo(
                "docs/architecture.md#a-passed-stream-and-the-browsers-link",
              )}
            >
              A passed stream and the browser's link
            </a>
            .
          </p>

          <Part id="graphics" icon="graphics">
            Graphics
          </Part>
          <p>
            How an RDP host draws its pipeline, one of three. The two in H.264
            are greyed in a browser whose <code>VideoDecoder</code> cannot
            decode the host's H.264, and <em>High quality</em> and{" "}
            <em>H.264 region</em>, which the page composes, where it cannot
            compose. On a phone or tablet, choose <em>H.264 full screen</em>.
            See <a href="#a-lossless-picture">A lossless picture</a> for having
            the host draw losslessly.
          </p>
          <Compare
            items={[
              {
                title: "High quality",
                sub: "The default. The pipeline's codecs without H.264, composed by the page, adaptive by frame rate.",
                rows: [
                  ["On a slow link", "Fewer frames, none of them coarser"],
                  [
                    "Picture",
                    "Exact where the host's policy is Lossless, and otherwise mostly at full quality at once, the rest sharpened within a moment of going still",
                  ],
                ],
              },
              {
                title: "H.264 full screen",
                tag: <Tag kind="beta">beta</Tag>,
                sub: "The whole desktop in H.264, rate-controlled to the browser's link, played as video by the browser's own decoder, with nothing composed in the page.",
                rows: [
                  [
                    "On a slow link",
                    "Coarser on a slow link, finer on a fast one",
                  ],
                  [
                    "Text",
                    "Softer than the other two, with H.264's artifacts: at 4:2:0, or at 4:4:4 from a host that encodes H.264 on its GPU, which keeps more of the colour (see Full chroma in H.264)",
                  ],
                  [
                    "Memory",
                    "The least of the three: recommended on a phone or tablet",
                  ],
                  ["Decoder failure", "Picks up again from the next keyframe"],
                ],
              },
              {
                title: "H.264 region",
                tag: <Tag kind="alpha">alpha</Tag>,
                sub: "H.264 where the desktop moves like video and the pipeline's other codecs elsewhere, composed by the page beside a video decoder.",
                rows: [
                  [
                    "On a slow link",
                    "The H.264 by its rate, the rest coarser first while the link is behind",
                  ],
                  ["Text", "Stays sharp"],
                  [
                    "Memory",
                    "The most of the three: not recommended on a phone or tablet",
                  ],
                ],
              },
            ]}
          />

          <Part id="devices" icon="camera">
            Camera and Microphone <Tag kind="experimental">experimental</Tag>
          </Part>
          <p>
            On an <code>rdp</code> or <code>wlshare</code> target, ticks that
            offer the remote this browser's camera and microphone for the whole
            session, each opening only while an application on the remote uses
            it. See <a href="#camera-and-microphone">Camera and microphone</a>.
          </p>

          <h3>One session per gateway</h3>
          <p>
            One gateway holds one session. A reload or a dropped connection
            normally resumes it; an RDP session with the graphics pipeline on or
            a Standard Mac's Adaptive session instead reconnects the engine,
            because the browser's compositor or decoder state is gone. An RDP
            session in <em>H.264 full screen</em> is a video stream instead, and
            resumes from a keyframe. A different browser that finds the owner
            attached is asked whether to take over; one arriving during the
            owner's reattach grace may claim the slot directly. Either starts at
            the picker with its own choices. The remote keeps its own desktop,
            so starting the target again returns to the same windows.
          </p>
          <p>
            See{" "}
            <a
              href={repo("docs/architecture.md#what-a-session-is-started-with")}
            >
              What a session is started with
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "target-passwords",
      title: "Target passwords",
      body: (
        <>
          <p>
            A target never writes its password. It names it, and the config
            keeps it encrypted in <code>[passwords]</code> under that name:
          </p>
          <Flow
            stages={[
              {
                icon: ICON.gateway,
                title: "The target names it",
                body: (
                  <p>
                    <code>password_ref = "workstation"</code> in its{" "}
                    <code>[[targets]]</code>
                  </p>
                ),
              },
              {
                icon: ICON.lock,
                title: "The config keeps it encrypted",
                body: (
                  <p>
                    <code>workstation = "$ZD;1;AES-256-GCM;…"</code> under{" "}
                    <code>[passwords]</code>
                  </p>
                ),
              },
              {
                icon: ICON.key,
                title: "Under your master password",
                body: (
                  <p>
                    Checked by <code>[master]</code>, and read from a file or,
                    under <code>zdesk tui</code>, the keychain
                  </p>
                ),
              },
            ]}
            hops={["by name", "AES-256-GCM, with the config's own salt"]}
          />
          <pre>
            <code>{`[[targets]]
name = "workstation"
protocol = "rdp"
host = "192.0.2.10"
username = "Administrator"
password_ref = "workstation"`}</code>
          </pre>
          <p>
            The two tables are printed for you to paste, never typed. For a new
            master password file, which this command writes:
          </p>
          <pre>
            <code>{`zdesk password master create -c zdesk.toml   # prints [master]`}</code>
          </pre>
          <p>
            Or, for a further config under an existing master password file:
          </p>
          <pre>
            <code>{`zdesk password master show -c zdesk.toml     # prints [master] under it`}</code>
          </pre>
          <p>
            Paste it into the config before printing the passwords:{" "}
            <code>encrypt</code> and <code>hash</code> read it.
          </p>
          <pre>
            <code>{`zdesk password encrypt -c zdesk.toml         # prints one value for [passwords]
zdesk password hash -c zdesk.toml            # prints the web login's [server].site_passwd_hash`}</code>
          </pre>
          <pre>
            <code>{`[master]
salt = "…"
check = "…"

[passwords]
workstation = "$ZD;1;AES-256-GCM;…"`}</code>
          </pre>
          <p>
            <code>password encrypt</code> asks for the password twice, or reads
            one line from a pipe, and encrypts it under the{" "}
            <code>[master]</code> already in the config, which it only reads.
            The name is yours to give when pasting, and it is what{" "}
            <code>password_ref</code> says. <code>vnc_password_ref</code> names
            a VNC server's own password the same way. Nothing secret is in
            either output, so it can go wherever the config is assembled: an
            editor, a Helm values file, a templated ConfigMap. A local
            instance's config is the TUI's to write: a target's password ref row
            on its configure screens takes a new password, or one another target
            already names, and writes both tables itself. Its passwords screen
            adds one before any target names it, with <kbd>n</kbd>.
          </p>
          <p>
            A value may also be left empty, <code>workstation = ""</code>, as a
            placeholder for a password not set yet: the target answers with the
            empty password until the real value is pasted over it, and a local
            instance's config whose names are all placeholders needs no{" "}
            <code>[master]</code> or master password.
          </p>
          <p>
            A served gateway's web login is kept under the same{" "}
            <code>[master]</code>, but as a bcrypt hash, as an htpasswd file
            keeps one, since the gateway only checks it.{" "}
            <code>[server].site_username</code> names the one user, and{" "}
            <code>[server].site_passwd_hash</code> holds the encrypted hash{" "}
            <code>password hash</code> prints. Nobody holding the config has the
            hash to test a guess against without the master password, and with
            it every guess still pays bcrypt's cost, so a served config always
            needs its master password.
          </p>
          <p>
            A gateway can instead leave its login to the proxy in front of it,
            which then signs you in (see{" "}
            <a href="#proxy-login">Leaving the login to the proxy</a>).
          </p>
          <h3>The master password</h3>
          <p>
            Every <code>[passwords]</code> value and the web login's hash is
            AES-256-GCM, under a key derived from your{" "}
            <strong>master password</strong> and the config's own salt. A served
            gateway reads it from a file named by{" "}
            <code>[server].master_password_file</code>: a container secret, a
            systemd credential, or a file only the gateway's account can read.
            The file holds the master password alone; a trailing newline is
            ignored. <code>password master create</code> writes it, readable by
            its user alone, and refuses to replace one that exists unless given{" "}
            <code>--force</code>, after which every value encrypted under the
            old one stops opening; <code>password master show</code> prints a{" "}
            <code>[master]</code> block under the existing master password, for
            a config that has none yet. The TUI keeps its own in the keychain
            (the macOS Keychain, Windows Credential Manager, or a Linux
            desktop's Secret Service: GNOME Keyring, KWallet), read once when
            the TUI starts and generated then if there is none, so you never
            type it. Nothing but the TUI reads the keychain.
          </p>
          <p>
            <code>zdesk check-config</code> does not read the master password,
            so it passes a config whose master password file is missing or holds
            the wrong one. The gateway finds out when it starts: it exits with
            the reason before it listens. A script or playbook that deploys a
            config should end by waiting for the gateway's port to open, and
            fail if it does not.
          </p>
          <Table
            head={["Started as", "Master password from"]}
            rows={[
              [
                <code>zdesk serve</code>,
                <>
                  <code>[server].master_password_file</code>; refused without
                  it, since the web login's password is always encrypted; never
                  asked
                </>,
              ],
              [
                <code>zdesk tui</code>,
                "the keychain, read when the TUI starts; generated and kept there when it has none; refused when the keychain will not answer, never asked",
              ],
              [
                <code>zdesk password</code>,
                <>
                  <code>[server].master_password_file</code>, else asked;{" "}
                  <code>password master create</code> asks twice and writes that
                  file
                </>,
              ],
            ]}
          />
          <p>
            A local instance has no <code>[server]</code> block, so its master
            password always comes from the keychain.
          </p>
          <p>
            A wrong master password is reported as one at start-up. Changing the
            master password means setting each password again under a new{" "}
            <code>[master]</code>.
          </p>
        </>
      ),
    },
    {
      id: "windows",
      title: (
        <>
          Windows (<code>rdp</code>)
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "workstation"
protocol = "rdp"
host = "192.0.2.10"
username = "Administrator"
password_ref = "workstation"`}</code>
          </pre>
          <p>
            The RDP client is the gateway's own, tested against Windows 10 and
            11's Remote Desktop over NLA. It carries the desktop, pointer,
            keyboard, mouse, resize, the clipboard, sound, and the browser's
            camera and microphone. It does not carry touch. Windows Home cannot
            be reached: it does not host Remote Desktop.
          </p>
          <Still
            name="windows-retina"
            caption="Windows' own Remote Desktop at a Mac's Retina density: Chrome on the host reports a device pixel ratio of 2."
          />
          <ul>
            <li>
              The host draws through the graphics pipeline (MS-RDPEGFX), which
              every session passes to the browser to compose. That takes nearly
              all of the picture's work off the gateway. It needs WebGL 2 and a
              cross-origin isolated page, which a proxy that drops the gateway's
              two isolation headers undoes. How the host draws the pipeline,{" "}
              <em>High quality</em>, <em>H.264 full screen</em> (beta) or{" "}
              <em>H.264 region</em> (alpha), is chosen at the picker.{" "}
              <em>H.264 full screen</em> is played as video and composed by
              nothing, so it needs only a browser that decodes H.264: a browser
              that cannot compose starts the target that way, with the other
              choices greyed, and one that can do neither cannot start it. A
              page that fails to compose the pipeline, its WebGL context lost
              among the causes, says so and points to <em>H.264 full screen</em>
              , which needs less memory.
            </li>
            <li>
              <code>egfx = false</code> makes the host draw with bitmap updates
              instead, which the gateway sends as lossless PNG tiles: the target
              for a browser that cannot compose the pipeline, on a link with
              room, since the tiles are not for a low-bandwidth link, a mobile
              device or high motion. The desktop then keeps its size: without
              the pipeline Windows resizes by rebuilding the share, which this
              gateway does not take.
            </li>
          </ul>

          <h3 id="two-displays">
            Two displays <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            <code>virtual_displays = 2</code> asks the host for two displays,
            each the session's size. Where the second sits against the first is
            chosen under the target at the picker,{" "}
            <strong>Second display</strong>: right, left, top or bottom, to
            match where the client's own second display is.
          </p>
          <TwoDisplays
            first={
              <>
                <strong>Display 1</strong> stays on the session's page
              </>
            }
            second={
              <>
                <strong>Display 2</strong> opens at <code>/display/2</code> in a
                new tab
              </>
            }
            drag="A window dragged over the edge between the two tabs arrives on the other display."
          />
          <p>
            The session starts on <em>All Displays</em>, in the floating menu's
            Display picker, which keeps the first display here and links to the
            second, <strong>Open Display 2 ↗</strong> under the menu's Display
            button: it opens at <code>/display/2</code> in a new tab of the same
            browser, just that display, with its own pointer and keyboard, and
            clicked again it brings that tab to the front. The picker's{" "}
            <code>Display 1</code> and <code>Display 2</code> show one display
            alone on this page. A window dragged over the edge between the two
            tabs arrives on the other display, as the pointer does, however
            their windows are arranged. With each tab full screen on a display
            of its own the edges meet, so it arrives where it was dragged to;
            with anything between the two pictures it arrives short by that
            much.
          </p>
          <p>
            While <em>All Displays</em> is chosen the Display picker and the
            menu's <strong>Info</strong> carry the same link. The page shows the
            display as it opens. On a session that follows the window, that
            tab's window sizes display 2. It needs the login of the browser
            holding the session and is shown in one tab at a time: a tab opening
            it while another shows it says it is in use and asks before it{" "}
            <strong>Take</strong>s it <strong>over</strong>, as a browser asks
            before taking a session, and the tab it was taken from says so and
            offers <strong>Take it back</strong>. That tab's menu{" "}
            <strong>Disconnect</strong>s it, and choosing one display alone
            closes it. Opened while it is not shown, it says it is not
            available. With the pipeline on, the browser holding the session
            composes both displays once and shows one; the second display's tab
            is painted from that same picture, so nothing is decoded twice.
            Under <em>H.264 full screen</em> each display is a video stream of
            its own, which its tab decodes. Checked against one Windows 11 host,
            the passthrough over two displays by a headless browser's sockets
            only, not yet by eye.
          </p>
          <p>
            The session belongs to the tab that started it. While that tab is
            closed or disconnected the gateway keeps the session for it for a
            minute, and under <em>H.264 full screen</em>, as on a Mac or
            wlshare, the second display's tab goes on showing its display and
            taking input meanwhile, under a notice that the session ends unless
            that tab is back. With the pipeline on, the picture is that tab's to
            compose, so the second display's tab says its display is not
            available and offers <strong>Retry</strong> for when the session is
            back.
          </p>
          <p>
            The second display's tab has a menu of its own, behind a button
            showing the display's number, 2, where the session's page shows 1
            instead of ☰. It holds what is that tab's alone,{" "}
            <strong>Immersive full screen</strong>, that display's size and
            density, and <strong>Disconnect</strong>; everything else stays in
            the menu on the session's page.
          </p>
          <p>
            The second display's tab is for a client with two physical displays,
            one for each. A client with one leaves the tab unopened, and has the
            first display here as it would alone, or picks a display. The tab is
            not supported on a phone or tablet, though nothing there stops you
            opening it.
          </p>

          <h3 id="a-lossless-picture">A lossless picture</h3>
          <p>
            By default a Windows host draws much of its desktop lossily, as
            RemoteFX Progressive and ClearCodec's NSCodec, which blur text and
            colours slightly. Its own policy decides that, and no setting in
            zDesk overrides it. To have it draw every pixel losslessly:
          </p>
          <ol className="steps">
            <li>
              <p>
                On the host, open the Local Group Policy Editor (
                <code>gpedit.msc</code>) and go to Computer Configuration &gt;
                Administrative Templates &gt; Windows Components &gt; Remote
                Desktop Services &gt; Remote Desktop Session Host &gt; Remote
                Session Environment. Enable{" "}
                <em>Configure image quality for RemoteFX Adaptive Graphics</em>{" "}
                and set it to <strong>Lossless</strong>. A Windows edition
                without the editor takes the same setting in the registry, from
                an elevated prompt:
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v ImageQuality /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                A domain's Group Policy, where one sets it, wins over either.
              </p>
            </li>
            <li>
              <p>
                Run <code>gpupdate /force</code>, then start a new session: one
                already running keeps the quality it started with.
              </p>
            </li>
            <li>
              <p>
                At the picker, keep <strong>Graphics</strong> on{" "}
                <em>High quality</em>. The host then draws only lossless codecs,
                planar and uncompressed rectangles, and passes them to the
                browser as they are.
              </p>
            </li>
            <li>
              <p>
                In the session, open the menu's <strong>Info</strong>: the{" "}
                <em>Host's picture</em> row reads <em>Lossless (Planar)</em> or
                similar. <em>Lossy (…)</em> names what the host drew with
                instead, and means the policy has not reached the session.
              </p>
            </li>
          </ol>
          <p>
            Lossless is costly, because the host draws what moves losslessly
            too: the opening desktop alone is about 7.6 MB, and a video in a
            window about 19 MB a second, before the host's own compression,
            which reaches the browser with them and takes about a third off
            planar drawing and half off scrolling. That suits a LAN. Such a host
            draws no H.264 under Lossless, so a session started with{" "}
            <em>H.264 full screen</em> or <em>H.264 region</em> ends at its
            first frame and says to start it High quality. See{" "}
            <a href={repo("docs/rdp-client.md#lossless-by-the-hosts-policy")}>
              Lossless, by the host's policy
            </a>{" "}
            for what was measured.
          </p>
          <h3 id="full-chroma">Full chroma in H.264</h3>
          <p>
            H.264 halves a picture's colour detail, keeping one chroma sample
            for every four pixels (4:2:0), unless a Windows host encodes it on
            its GPU: then it sends the rest of the chroma for whatever is still,
            and the page puts the two back together at 4:4:4 there, which keeps
            more of the colour of coloured text and thin coloured lines. What
            moves stays at 4:2:0 until it stops, a video for as long as it
            plays. It is still H.264: softer than <em>High quality</em>, and
            with artifacts of its own. A host encodes H.264 in software unless
            its policy says otherwise, and a virtual machine without a GPU of
            its own cannot. To have a host with a GPU use it:
          </p>
          <ol className="steps">
            <li>
              <p>
                In the Local Group Policy Editor, at the same place as above,
                enable{" "}
                <em>
                  Configure H.264/AVC hardware encoding for Remote Desktop
                  Connections
                </em>
                . Or from an elevated prompt:
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v AVCHardwareEncodePreferred /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                That is all <em>H.264 full screen</em> needs.
              </p>
            </li>
            <li>
              <p>
                For <em>H.264 region</em> as well, enable{" "}
                <em>
                  Prioritize H.264/AVC 444 graphics mode for Remote Desktop
                  Connections
                </em>{" "}
                in the same place, or:
              </p>
              <pre>
                <code>{`reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services" /v AVC444ModePreferred /t REG_DWORD /d 1 /f`}</code>
              </pre>
              <p>
                Without it a session by region draws no H.264 at all; with it,
                it draws the whole desktop in H.264, the still parts too.
              </p>
            </li>
            <li>
              <p>
                Restart the Remote Desktop service, which ends the sessions
                connected, with <code>Restart-Service TermService -Force</code>{" "}
                in an elevated PowerShell, or restart the host.
              </p>
            </li>
            <li>
              <p>
                To check, start a session with <em>H.264 full screen</em> and
                open the menu's <strong>Info</strong>: the{" "}
                <em>Host's picture</em> row reads <em>H.264 at 4:4:4</em> once
                the host has sent its first chroma, and <em>H.264 at 4:2:0</em>{" "}
                before that and from a host encoding in software. On the host,
                Event Viewer at Applications and Services Logs &gt; Microsoft
                &gt; Windows &gt; RemoteDesktopServices-RdpCoreTS &gt;
                Operational has event 170 naming the hardware encoder in use.
              </p>
            </li>
          </ol>
          <p>
            Both settings are the host's, for every Remote Desktop client of it.
            Tested on Windows 11 with Intel UHD Graphics 630. The page copies
            each picture out of the browser's video decoder to put the two
            together, a cost only such a host's sessions pay, and a browser that
            cannot shows them at 4:2:0. See{" "}
            <a href={repo("docs/rdp-client.md#444-and-the-hosts-policy")}>
              4:4:4 and the host's policy
            </a>
            .
          </p>
          <p>
            Another RDP server, an older Windows or xrdp say, may happen to work
            but is not tested against. See{" "}
            <a href={repo("docs/rdp-client.md")}>The RDP client</a>.
          </p>
        </>
      ),
    },
    {
      id: "macs",
      title: (
        <>
          Macs (<code>vnc</code> with an Apple subtype)
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "mac"
protocol = "vnc"
subtype = "ard"   # or "ard-high-performance"
host = "192.0.2.11"
username = "andrew"
password_ref = "mac"`}</code>
          </pre>
          <p>
            A Mac needs no additional software. Give the target the Mac{" "}
            <em>account's</em> username and password, not a Screen Sharing
            password: that selects Apple Remote Desktop authentication, so the
            connection lands at the user's own screen rather than a login
            window. The Mac must grant that account Observe and Control in
            Remote Management's per-user access list; the default "All users"
            setting rejects the connection with the same error as wrong
            credentials. See{" "}
            <a href={repo("docs/apple-vnc-889.md#remote-management-access")}>
              Remote Management access
            </a>
            .
          </p>
          <Compare
            level={3}
            items={[
              {
                title: "Standard",
                sub: <code>subtype = "ard"</code>,
                rows: [
                  [
                    "Displays",
                    "The Mac's physical displays, one at a time or combined",
                  ],
                  ["Follows the window", <Mark value="no">no</Mark>],
                  [
                    "Sound",
                    <Mark value="no">none; the Mac keeps playing</Mark>,
                  ],
                  [
                    "Picture",
                    "Apple's Adaptive, passed, or the gateway's tiles",
                  ],
                ],
              },
              {
                title: "Standard on a virtual display",
                tag: <Tag kind="unofficial">unofficial</Tag>,
                sub: (
                  <>
                    <code>subtype = "ard"</code>,{" "}
                    <code>virtual_display = true</code>
                  </>
                ),
                rows: [
                  [
                    "Displays",
                    "One virtual display, the physical ones disabled meanwhile",
                  ],
                  ["Follows the window", <Mark value="yes">yes</Mark>],
                  ["Sound", <Mark value="no">none</Mark>],
                  [
                    "Picture",
                    <>
                      as <code>ard</code>
                    </>,
                  ],
                ],
              },
              {
                title: "High Performance",
                sub: <code>subtype = "ard-high-performance"</code>,
                rows: [
                  [
                    "Displays",
                    "One virtual display up to 3840×2160 backing pixels, or two (beta)",
                  ],
                  ["Follows the window", <Mark value="yes">yes</Mark>],
                  ["Sound", <Mark value="yes">always, AAC-ELD</Mark>],
                  ["Picture", "HEVC, or H.264 (beta), passed"],
                ],
              },
            ]}
          />
          <h3>Standard</h3>
          <p>
            <strong>
              <code>subtype = "ard"</code>
            </strong>{" "}
            is Screen Sharing's Standard mode: the Mac's physical displays, one
            at a time or all of them, at their own density. A session of one
            screen at a time or of Combined Display (alpha) is started with the
            picker's Adaptive, the default, which passes the Mac's own Adaptive
            picture for the page to decode, or Full quality, lossless (beta),
            the gateway's lossless tiles of the Mac's Full quality. It has no
            resize and no sound; the Mac keeps playing on its own output.
          </p>
          <p>
            <strong>
              For Standard mode, a Mac with more than one display connected is
              best given <code>virtual_display = true</code>
            </strong>{" "}
            (below). The session then has a single virtual display in place of
            all of the Mac's displays, which are disabled meanwhile, and that
            display is resized to follow the browser window, so the whole
            desktop always fits the window without scrolling; the Mac's physical
            displays are never resized. It is only ever the one; two virtual
            displays come with High Performance alone. Combined Display, every
            screen at once, is shown at 100%, so it works well only for two
            small displays side by side that fit one browser window, and
            anything larger has to be scrolled constantly. It has no picture
            ceiling: every screen is shown whole, however many there are and
            whatever they come to, at the pixels the browser's density gives it,
            so a 1x browser still has a 2x screen scaled down, by the page or by
            the gateway (above).
          </p>
          <p>Every Apple subtype carries the Mac's native pasteboard.</p>

          <h3>High Performance</h3>
          <p>
            <strong>
              <code>subtype = "ard-high-performance"</code>
            </strong>{" "}
            is High Performance mode as Apple's viewer has it. Apple offers it
            only on a Mac with Apple silicon and macOS Sonoma 14 or later; a
            real Intel Mac, being obsolete, is not checked. The Mac disables its
            physical displays and puts every window on one virtual display,
            sized by the session, up to 3840×2160 backing pixels. Picture and
            sound come over the Mac's media stream, HEVC and AAC-ELD over SRTP:
          </p>
          <ul>
            <li>
              <Tag kind="beta">beta</Tag> <code>virtual_displays = 2</code> asks
              the Mac for two virtual displays, Apple's viewer's "2 Virtual
              Displays", the second to the right of the first: the Mac places
              it, so the picker offers no other side. To have it on another
              side, arrange the displays on the Mac while the session is open,
              in System Settings → Displays → Arrange: drag the second display
              to the left of the first, above it or below it. The session
              follows — each tab keeps its own display and the pointer crosses
              the edge they now share — and the Mac may keep the arrangement for
              the next session; when it has not, it is on the right again. The
              session starts on the Display picker's <em>All Displays</em>,
              which keeps the first here and links to the second:{" "}
              <strong>Open Display 2 ↗</strong> under the menu's Display button
              opens it at <code>/display/2</code> in a new tab of the same
              browser, as on an RDP target, and the picker shows either alone;
              on a session that follows the window that tab's window sizes the
              second display. The Mac sends a stream for each display, the
              second to UDP port 5902, and the gateway passes only the displays
              shown. As on RDP, a window dragged over the edge between the two
              tabs arrives on the other display, and the second display's tab is
              not recommended on a client with one physical display, and not
              supported on a phone or tablet.
            </li>
          </ul>
          <Clip
            name="mac-two-displays"
            caption="A window dragged from the first display's tab to the second and back, on a High Performance Mac's two virtual displays in two Chrome tabs on Windows."
          />
          <ul>
            <li>
              The Mac sends to the gateway's UDP ports 5900 and 5901, and 5902
              for a second display, so a firewall or NAT between them must let
              that through.
            </li>
            <li>
              <Tag kind="qa">QA only</Tag> Where it cannot, as for a virtual Mac
              behind its host's NAT, <code>relay = "host:port"</code> reaches
              the Mac through{" "}
              <a href={repo("crates/zdesk-relay/README.md")}>
                <code>zdesk-relay</code>
              </a>
              , run on a machine that reaches both, with <code>host</code> the
              Mac as the relay reaches it. The gateway only connects out, to the
              relay's one TCP port, which carries the media stream too. The
              relay has no authentication yet.
            </li>
            <li>
              A Linux gateway needs <code>net.core.rmem_max</code> of at least
              4194304 for the picture's socket, and the log warns when it is
              lower: the stock 212992 loses keyframes at Retina sizes.
            </li>
            <li>
              The gateway decodes neither of the Mac's streams: the picture is
              passed, as the HEVC or the H.264 chosen at the picker.
            </li>
            <li>
              The H.264 passthrough needs nothing added in the page: the Mac is
              asked for H.264 in place of its HEVC, and the browser decodes it
              with its own decoder, which more browsers have for H.264 than for
              HEVC. So a default build serves the target, with no software
              decoder, to any browser that has <code>VideoDecoder</code>,
              Firefox included, and the picker offers the H.264 only in those
              browsers; without <code>VideoDecoder</code> it is greyed. The
              picker does not ask the decoder itself: a browser whose decoder
              does not take the Mac's H.264 says so in the session, by the
              decoder's error.
            </li>
            <li>
              The HEVC passthrough sends the HEVC only when the page's startup
              probe finds a decoder path. Support depends on the browser,
              platform and GPU, so the picker is authoritative. The gateway can
              also serve the optional software picture decoder described in{" "}
              <a href={repo("zdesk.example.toml")}>
                <code>zdesk.example.toml</code>
              </a>
              .
            </li>
            <li>
              The Mac's HEVC is 4:4:4, a colour sample for every pixel, which
              keeps coloured text crisp. Safari may show it at 4:2:0, a colour
              sample for every four pixels: Safari 27.2 does, on a Mac and on an
              iPhone, and a later one may not. Chrome and Edge on a desktop keep
              the colour whole where they decode this HEVC. This is the HEVC's
              alone: the Mac's H.264 is 4:2:0 in every browser.
            </li>
            <li>
              The Mac mutes its own speakers while it streams, so a session
              always carries AAC-ELD sound. The page probes that separately; if
              it cannot decode the sound, the session continues without audio
              and the menu says why.
            </li>
          </ul>

          <h3>
            Standard on a virtual display{" "}
            <Tag kind="unofficial">unofficial</Tag>
          </h3>
          <p>
            <code>virtual_display = true</code> on an <code>ard</code> target
            opens Standard mode on such a virtual display, with resize and
            without the media stream or sound, the physical displays disabled
            meanwhile. It is the recommended way to reach a Mac with more than
            one display connected: its one virtual display stands in for all of
            them, where Combined Display is impractical in a browser past two
            small screens. Apple's viewer never offers this combination; it was
            tested on macOS 26 only.
          </p>
          <p className="note">
            Apple documents none of this protocol. Both modes are reverse
            engineered and only as correct as the Macs they were measured
            against, and a macOS update is free to change any of it. See{" "}
            <a href={repo("docs/apple-vnc-889.md")}>
              Apple RFB 003.889, as measured
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "wlshare",
      title: (
        <>
          wlshare (<code>vnc</code>, <code>subtype = "wlshare"</code>)
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "wayland"
protocol = "vnc"
subtype = "wlshare"
host = "192.0.2.12"
username = "me"
password_ref = "wayland"`}</code>
          </pre>
          <p>
            <a href={pagePath("en", "wlshare")}>wlshare</a> is this project's
            own VNC server for wlroots-based Wayland desktops. The subtype makes
            the gateway list wlshare's private RFB extensions: its H.264 stream
            of the whole desktop, which is passed through untouched and paced to
            the browser's link, pixel density, the output list, sound, and, in a
            session started with them, the browser's camera and microphone as
            PipeWire devices on the desktop. Without the subtype the same server
            is read as any VNC server is. Setting up wlshare itself, from
            installing it to a headless desktop up at boot, is in the{" "}
            <a href={pagePath("en", "wlshare-guide")}>wlshare guide</a>.
          </p>
          <Still
            name="wlshare-retina"
            caption={
              <>
                Sway through wlshare at a Mac's Retina density:{" "}
                <code>wlr-randr</code> reports its headless output at scale 2,
                resized from 3456×1802 to 3456×2168 as the browser went into
                immersive full screen.
              </>
            }
          />
          <h3>The picture</h3>
          <p>
            The picker's Picture group has four, in two kinds: <em>Adaptive</em>
            , fitted to the link and never lossless, and{" "}
            <em>Lossless (requires high bandwidth)</em>, not recommended on a
            phone or tablet: Wi-Fi or better is recommended for the picture that
            settles to lossless, and a wired connection for the fully lossless
            one. All four are passed through, so no label says so, and no key
            tunes any of them: wlshare codes each one way.
          </p>
          <Compare
            items={[
              {
                title: "Video",
                sub: "Adaptive, and the default. The whole desktop as wlshare's H.264, 4:2:0, at the quality wlshare decides.",
                rows: [
                  [
                    "On a slower link",
                    "A coarser picture first, then fewer frames; finer again once the desktop stops",
                  ],
                  [
                    "Host's processor",
                    "The lighter; the host's hardware encoder where it has one",
                  ],
                  ["Text", "Can be less crisp"],
                  ["Lossless", <Mark value="no">never</Mark>],
                ],
              },
              {
                title: "Video 4:4:4",
                tag: <Tag kind="alpha">alpha</Tag>,
                sub: "Adaptive: the video with a colour sample for every pixel, coded as three H.264 streams, one for each of the picture's planes, or as one HEVC stream by a Mac's encoding agent.",
                rows: [
                  [
                    "On a slower link",
                    "A coarser picture first, then fewer frames; finer again once the desktop stops",
                  ],
                  [
                    "Host's processor",
                    "The host's hardware encoder where it has one, as the video; libx264 otherwise",
                  ],
                  ["Text", "Crisper than the video"],
                  ["Lossless", <Mark value="no">never</Mark>],
                ],
              },
              {
                title: "Settles to lossless",
                sub: "Lossless, Wi-Fi or better recommended: what is still as lossless WebP, and a video stream of its own for each region that moves.",
                rows: [
                  [
                    "Link",
                    "Room to spare: several times the video's bytes, tens of Mbit/s while something large moves",
                  ],
                  [
                    "Moving regions",
                    "H.264 from the host's hardware encoder or libx264",
                  ],
                  ["Text", "Lossless once still"],
                  ["Lossless", <Mark value="yes">once a region stops</Mark>],
                ],
              },
              {
                title: "Fully lossless",
                tag: <Tag kind="experimental">experimental</Tag>,
                sub: "Lossless, a wired connection recommended: every tile lossless, still or moving, as a Windows host draws over RDP under its Lossless policy.",
                rows: [
                  [
                    "Link",
                    "A LAN: about a ninth of a PNG's bytes or less on a still desktop, hundreds of Mbit/s while a video plays",
                  ],
                  [
                    "Host's processor",
                    "More than Settles to lossless while something moves, coded in software",
                  ],
                  ["Text", "Lossless"],
                  ["Lossless", <Mark value="yes">always</Mark>],
                ],
              },
            ]}
          />
          <p>
            <em>Video 4:4:4</em> is the video with a colour sample for every
            pixel, where H.264's 4:2:0 keeps one for every four, so coloured
            text stays crisp. It is coded in the video's own codec: the
            picture's three planes, each an H.264 stream of its own, which the
            page decodes with a decoder each and puts back together on the GPU.
            It is coded as the video is, by the host's hardware H.264 encoder
            where it has one and libx264 otherwise, and a change with no colour
            in it, black text on white, is one stream's alone. By either encoder
            it takes about two and a half times the video's processor for about
            a tenth fewer bytes and a finer picture, and shows a whole 2880x1800
            screen in motion at fewer frames a second than the video. On a host
            that codes its video on an encoding agent, the agent codes the three
            planes too, at the video's frame rate over a virtual machine's link
            to its host. It is greyed where the video is, and where the browser
            has no WebGL 2. It needs zDesk 0.0.538 and wlshare 0.0.145, or
            later.
          </p>
          <p>
            Where that agent runs on a Mac with Apple silicon, it codes{" "}
            <em>Video 4:4:4</em> as HEVC instead, by the Mac's hardware: one
            stream of the whole picture, in the shape the page's own HEVC
            decoder takes, sent to a browser that decodes HEVC at 4:4:4,
            natively or through the gateway's software decoder. Chrome, Edge and
            Firefox on a desktop do; Safari, and every browser on an iPhone or
            an iPad, is sent the three planes, since its decoder hands HEVC at
            4:4:4 back with the colour of every four pixels shared. A host set
            to <code>prefer-software</code>, or a desktop past about 35.6
            million pixels, is sent the three planes too. Each frame says which
            it is, so the page follows a change of agent. It is best effort, the
            three planes the picture meant to work everywhere, and needs zDesk
            0.0.540 and wlshare 0.0.147, or later.
          </p>
          <p>
            <em>Settles to lossless</em> sends each region that moves lossless
            again once it stops. Its moving regions are wlshare's H.264, so it
            needs the browser's decoder as <em>Video</em> does, and is greyed
            where the decoder refuses it. <em>Fully lossless</em> sends every
            tile that changes losslessly, and a slower link gets fewer of them,
            never coarser ones: what is still in RDP's planar codec, and what
            moves predicted from its neighbours, as JPEG-LS predicts, before it
            is compressed. The page decodes those tiles itself, as it composes
            an RDP host's pipeline, so <em>Fully lossless</em> needs no video
            decoder, and is greyed where the page cannot compose one.
          </p>
          <h3>
            Two outputs <Tag kind="beta">beta</Tag>
          </h3>
          <p>
            A desktop with exactly two outputs, monitors or headless ones, is
            listed with <em>All Displays</em> and starts on it: the first stays
            here, and <strong>Open Display 2 ↗</strong> under the menu's Display
            button opens the second at <code>/display/2</code> in a new tab of
            the same browser, with its own pointer and keyboard, as on an{" "}
            <code>rdp</code> target with{" "}
            <a href="#two-displays">two virtual displays</a>, and a window
            dragged over the edge between the two tabs arrives on the other
            display, as it does there. <code>virtual_displays = 2</code> asks
            wlshare for two, as it asks a Windows host or a Mac: on sway wlshare
            has the compositor make a second headless output, and a session
            started with two and asked for one, the default, keeps one; on
            another compositor the outputs are what the compositor has.
          </p>
          <h3>Logging in and versions</h3>
          <p>
            The example uses the account wlshare runs as, checked through PAM
            over RSA-AES. If wlshare instead uses its <code>[password]</code>{" "}
            table, keep that password under <code>password_ref</code> and omit{" "}
            <code>username</code>: RSA-AES then sends the password alone. Since
            wlshare offers no classic VNC authentication,{" "}
            <code>vnc_password_ref</code> does not apply to it.
          </p>
          <p>
            The gateway and wlshare must speak the same version of wlshare's
            protocol; <code>wlshare --version</code> names the one a wlshare
            speaks. A session against a wlshare of another version fails at
            connect, naming both, and is fixed by upgrading whichever of the two
            is older. A wlshare release that changes nothing of the protocol
            keeps its version.
          </p>
          <p>
            See <a href={repo("docs/wlshare-density.md")}>density</a>,{" "}
            <a href={repo("docs/wlshare-outputs.md")}>outputs</a>,{" "}
            <a href={repo("docs/wlshare-audio.md")}>audio</a>,{" "}
            <a href={repo("docs/wlshare-camera.md")}>camera</a> and{" "}
            <a href={repo("docs/wlshare-microphone.md")}>microphone</a>.
          </p>
        </>
      ),
    },
    {
      id: "other-vnc-servers",
      title: (
        <>
          Other VNC servers (<code>vnc</code>)
        </>
      ),
      body: (
        <>
          <pre>
            <code>{`[[targets]]
name = "workstation-vnc"
protocol = "vnc"
host = "192.0.2.13"
vnc_password_ref = "workstation-vnc"`}</code>
          </pre>
          <p>
            A plain target takes <code>vnc_password_ref</code> for classic VNC
            authentication, or <code>username</code> and{" "}
            <code>password_ref</code> for RSA-AES. For a password-only RSA-AES
            server, use <code>password_ref</code> without <code>username</code>.
            The gateway asks for ZRLE, which every current VNC server has, and
            reads nothing else but Raw; the older standard encodings, Tight and
            the other vendor or lossy ones are not listed, and sends its picture
            as lossless PNG tiles, which are not for a low-bandwidth link, a
            mobile device or high motion. The target is shown at its server's
            own size, at 1x, and carries no sound, camera or microphone.
            Standard RFB cannot say that its pixels are HiDPI; see{" "}
            <a href={repo("docs/standard-rfb-hidpi.md")}>
              HiDPI over standard RFB
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "the-clipboard",
      title: "The clipboard",
      body: (
        <>
          <p>
            Every session carries the clipboard's text both ways, on every kind
            of target, and does it by itself wherever the browser lets the page
            at its clipboard:
          </p>
          <ul>
            <li>
              <strong>This computer to the remote.</strong> Copy here, then
              click back into the session's page: as it gains focus the page
              reads this browser's clipboard and puts it on the remote's, for
              the remote's own paste key.
            </li>
            <li>
              <strong>The remote to this computer.</strong> Copy on the remote:
              the text arrives as it is copied and goes on this browser's
              clipboard, for the next paste here.
            </li>
          </ul>
          <p>
            On two displays the second display's tab does it as well, whichever
            of the two is in front.
          </p>
          <p>
            If automatic copying fails in either direction, use the menu's{" "}
            <strong>Clipboard</strong> panel to copy text by hand.{" "}
            <a href="https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API#security_considerations">
              Browser clipboard rules
            </a>{" "}
            can affect each direction differently.
          </p>
          <ul>
            <li>
              <strong>Safari and Firefox.</strong> These browsers require a
              recent interaction with the page to write to the clipboard and may
              ask you to choose <em>Paste</em> before the page can read it.
              Switching back to the session or receiving text from the remote
              may not be enough to trigger a copy. In Safari, a copy you make on
              the remote with the keyboard in the session usually still comes
              through, since its text arrives just after your keypress.
            </li>
            <li>
              <strong>Chrome, Edge and other Chromium browsers.</strong> The
              browser may ask for permission to read the clipboard. If you block
              access, zDesk can't automatically send local text to the remote.
              Copying from the remote may still work. You can change the
              permission in the site's settings.
            </li>
          </ul>
          <p>Other limits on automatic copying apply in all browsers:</p>
          <ul>
            <li>
              <strong>While the page has no focus.</strong> A browser lets only
              the page in front at its clipboard, so a copy on the remote made
              while you are in another window or tab is not put on this
              computer's clipboard, then or later.
            </li>
            <li>
              <strong>While the menu or the Clipboard panel is open.</strong>{" "}
              Nothing goes either way then, so what you copy off the panel stays
              put.
            </li>
            <li>
              <strong>For the same text copied again.</strong> zDesk can't tell
              a fresh copy of the text it last found on this computer's
              clipboard from that text simply still being there, so it doesn't
              send it again: stale text would overwrite what the remote holds
              now. That matters once the remote's clipboard has changed since,
              as after the browser refused to put the remote's latest copy on
              this computer's clipboard, or after a Send from the panel. Send it
              from the panel instead. The same goes the other way: a copy on the
              remote that didn't reach this computer's clipboard doesn't reach
              it when made again either, since zDesk takes it for the same copy.
              Press <strong>Copy</strong> in the panel instead.
            </li>
            <li>
              <strong>
                For anything but text, or more than 512 KiB of it.
              </strong>{" "}
              The clipboard carries text alone, and a larger copy is refused,
              not cut short; the panel says how large it was.
            </li>
            <li>
              <strong>
                On a plain VNC server that announces no clipboard.
              </strong>{" "}
              The panel says so: such a server may take nothing.
            </li>
          </ul>

          <h3 id="the-clipboard-panel">The Clipboard panel</h3>
          <p>
            Open the menu with ☰, at the bottom right of the session's page
            unless you have dragged it elsewhere, and press{" "}
            <strong>Clipboard</strong>. It reads <em>Fetching…</em> while it
            asks the remote what its clipboard holds, then opens the panel, at
            the bottom right of the window, or along the bottom on a phone. The
            desktop behind it is view only until the panel closes, by its ✕ or a
            click on the desktop.
          </p>
          <Mockup
            name="session-menu"
            locale="en"
            caption={
              <>
                The menu open, its ☰ turned to ✕ and the desktop dimmed and
                view only: <strong>Clipboard</strong> opens the panel.
              </>
            }
          />
          <MockupPair
            locale="en"
            items={[
              {
                name: "clipboard-fetched",
                caption: (
                  <>
                    From the remote: the card says what is on its clipboard, and{" "}
                    <strong>Copy</strong> puts it on this browser's.
                  </>
                ),
              },
              {
                name: "clipboard-send",
                caption: (
                  <>
                    To the remote: text pasted into the box, then{" "}
                    <strong>Send</strong>.
                  </>
                ),
              },
            ]}
          />
          <p>From the remote to this computer:</p>
          <ol className="steps">
            <li>
              <p>
                Copy on the remote as usual, and open the panel. It shows the
                last copy zDesk saw on the remote without showing the text: its
                CRC32, its length in bytes and when zDesk saw it, or UNKNOWN
                where it can't tell, which tell you it is the copy you meant.
              </p>
            </li>
            <li>
              <p>
                Press <strong>Copy</strong>. The text goes on this browser's
                clipboard, and the panel says <em>Clipboard copied</em>. To read
                it first, or take only part of it, click the card: the text
                opens in the box, to select and copy with this computer's copy
                key.
              </p>
            </li>
            <li>
              <p>Close the panel, and paste where you want it.</p>
            </li>
          </ol>
          <p>From this computer to the remote:</p>
          <ol className="steps">
            <li>
              <p>
                Copy on this computer, and open the panel. Click the card to
                turn it into a box for text; a click in the box selects all of
                it, so what you paste replaces it.
              </p>
            </li>
            <li>
              <p>
                Paste into the box with this computer's paste key (Ctrl+V, or ⌘V
                on a Mac; on a phone or tablet, touch and hold, then Paste), or
                type into it, and press <strong>Send</strong>. The panel reads{" "}
                <em>Sending…</em> until the remote answers, and then{" "}
                <em>Clipboard sent to remote</em> where it took the text.
              </p>
            </li>
            <li>
              <p>
                Close the panel, and paste on the remote with its own paste key.
              </p>
            </li>
          </ol>
          <p>
            <strong>Send</strong> replaces what is on the remote's clipboard. A
            Windows host and a wlshare server say whether they took it, and one
            that didn't reads <em>The remote did not take the clipboard</em>. A
            Mac and a plain VNC server confirm nothing, so a send there reads{" "}
            <em>Sent. This remote does not confirm receipt</em>, and a send no
            answer came back for reads{" "}
            <em>No answer from the remote; it may not have the clipboard</em>.
            The count under the box is against the 524,288 bytes (512 KiB) one
            transfer carries. On a plain VNC server that announces no clipboard
            the panel says so, and a send there reads{" "}
            <em>Sent, but this server may ignore it</em>. A plain VNC server
            that doesn't offer the Extended Clipboard extension carries Latin-1
            alone, by itself and from the panel alike: zDesk sends any other
            character, Chinese among them, as <code>?</code>. Should the browser
            refuse <strong>Copy</strong>, with{" "}
            <em>This browser refused the copy</em>, click the card and copy the
            text from the box with the copy key instead.
          </p>
        </>
      ),
    },
    {
      id: "camera-and-microphone",
      title: "Camera and microphone",
      body: (
        <>
          <p>
            <strong>Camera</strong> and <strong>Microphone</strong> are ticks at
            the picker on an <code>rdp</code> or <code>wlshare</code> target,
            which offer the remote this browser's camera and microphone. Both
            are <Tag kind="experimental">experimental</Tag>, off until ticked
            and remembered per target as every choice is. A session started with
            the camera gives the remote a camera as it connects, and this
            browser's camera opens only while an application on the remote uses
            it, so its light is off the rest of the time; the Info card's Camera
            row says which. The microphone is the same: plugged in as the
            session connects, and this browser's microphone open only while
            something on the remote records, as the Info card's Microphone row
            says. They are for someone who needs one for a while, a call or a
            recording, and are sent as cheaply as that allows: H.264 from the
            browser passed untranscoded, and mono speech Opus at a low fixed
            bitrate. An Apple target and a plain <code>vnc</code> target offer
            neither.
          </p>
          <Table
            head={["Target", "Camera", "Microphone"]}
            rows={[
              [
                <code>rdp</code>,
                <Mark value="yes">a Windows host that redirects cameras</Mark>,
                <Mark value="yes">
                  started once something on the host records
                </Mark>,
              ],
              [
                <>
                  <code>vnc</code>, <code>wlshare</code>
                </>,
                <Mark value="yes">a PipeWire camera on the desktop</Mark>,
                <Mark value="yes">an ordinary PipeWire source</Mark>,
              ],
              [
                <>
                  <code>vnc</code>, Apple subtypes
                </>,
                <Mark value="no" />,
                <Mark value="no" />,
              ],
              [<code>vnc</code>, <Mark value="no" />, <Mark value="no" />],
            ]}
          />
          <p>
            On RDP the camera needs a Windows host that redirects cameras: a
            workstation, or a Windows Server carrying the Remote Desktop Session
            Host role. A Windows host starts the microphone only once something
            on it records.
          </p>
          <p>
            On wlshare the camera is a PipeWire camera on the desktop, and a
            browser there reaches it only through{" "}
            <code>xdg-desktop-portal</code> with{" "}
            <code>xdg-desktop-portal-gtk</code>, which wlshare's package
            recommends; Chrome also needs{" "}
            <code>chrome://flags/#enable-webrtc-pipewire-camera</code> turned
            on. Without them a page that asks for a camera finds none. The
            microphone needs neither: it is an ordinary PipeWire source.
          </p>
        </>
      ),
    },
    {
      id: "throughput",
      title: "Throughput",
      body: (
        <>
          <p>
            A gateway whose config has a <code>[meter]</code> table with{" "}
            <code>enabled = true</code> records what moves between each browser
            and itself: every WebSocket data frame written to the browser and
            read from it, headers included, by the target the browser had chosen
            and by socket, the session's, its sound's, its camera's and its
            microphone's. The hop from the gateway to the target is not counted.
            It reads its counters once a second and writes a minute at a time to
            an SQLite database in its state directory,{" "}
            <code>meter.sqlite3</code> unless <code>database</code> names
            another, keeping each target's socket's newest{" "}
            <code>max_records</code> minutes: a week, by default, for a socket
            busy all week. Without the table nothing is recorded and the page
            offers no Throughput view.
          </p>
          <pre>
            <code>{`[meter]
enabled = true`}</code>
          </pre>
          <p>
            <strong>Throughput</strong> under the picker's targets opens the
            view, and so does <strong>Throughput</strong> on a session's Info
            card. Its two tiles give the rate right now to the browser and from
            it, in bits per second, with the range's average and its busiest
            second under each. The average leaves out the time nothing moved in:
            every idle second, or, where the graph is drawn from minutes, every
            idle point. Over a range read back from the records, the busiest
            second is the higher of the graph's busiest point and the busiest
            second any one target's socket recorded. Under the tiles each
            direction has its graph of the range, on a scale of its own, since
            the two often differ by orders of magnitude; the dashed line is the
            average. The selects narrow the tiles and the graphs to one target
            or one socket and choose the range: one from the list, a length of
            your own back from now (<strong>Custom…</strong>), or a start and an
            end (<strong>Between…</strong>). A range up to five minutes back is
            drawn as it comes in, second by second. A longer one, and every
            start and end, is read back from the records: up to an hour long it
            keeps its seconds, several averaged into a point where there are
            more than 600, and past an hour it is drawn from the minutes
            recorded, as <strong>Everything kept</strong> always is, however
            little has been kept. <strong>Pause</strong> holds the graphs still
            until <strong>Resume</strong>.
          </p>
          <Mockup
            name="throughput"
            locale="en"
            caption={
              <>
                Throughput on a session's Info card, over its last minute
                scrolled through four times: the picture to the browser in
                bursts of tens of megabits, and what the browser sends back in
                hundreds of kilobits.
              </>
            }
          />
        </>
      ),
    },
    {
      id: "local-instances",
      title: "Local instances",
      body: (
        <>
          <p>
            Native installs include a terminal control plane that runs several
            gateways on one machine, each with its own config and browser
            origin:
          </p>
          <pre>
            <code>zdesk tui</code>
          </pre>
          <Flow
            stages={[
              {
                icon: ICON.browser,
                title: "Your browser",
                body: (
                  <p>
                    The landing page at <code>zdesk.localhost:52380</code>, each
                    instance at{" "}
                    <code>{"<instance>.zdesk.localhost:52380"}</code>
                  </p>
                ),
              },
              {
                icon: ICON.terminal,
                title: (
                  <>
                    <code>zdesk tui</code>
                  </>
                ),
                body: (
                  <p>
                    Owns the port on loopback, logs a browser in with a PIN, and
                    proxies each subdomain
                  </p>
                ),
              },
              {
                icon: ICON.gateway,
                title: "Instances",
                body: (
                  <p>
                    One gateway each, with its own config, started and stopped
                    from the TUI
                  </p>
                ),
              },
            ]}
            hops={[
              "loopback only",
              "each its private Unix socket or named pipe",
            ]}
          />
          <p>
            It listens on loopback only, on port 52380 unless{" "}
            <code>--port</code> or <code>ZDESK_TUI_PORT</code> says otherwise,
            and refuses to start on a port something else is serving. Open{" "}
            <a href="http://zdesk.localhost:52380">
              http://zdesk.localhost:52380
            </a>
            ; each running instance is at{" "}
            <code>{"http://<instance>.zdesk.localhost:52380"}</code>. It answers
            only those names at its own port. <code>localhost</code>,{" "}
            <code>127.0.0.1</code> and <code>[::1]</code> at that port are
            redirected to <code>zdesk.localhost</code>. Any other host or port
            is refused, so a tunnel or port forward that arrives under another
            name or port does not reach the TUI. One that arrives as{" "}
            <code>zdesk.localhost</code> at this port, or rewrites the host to
            it, does.
          </p>
          <h3>First run</h3>
          <ol className="steps">
            <li>
              <p>
                Run <code>zdesk tui</code>. The first start asks for a language,
                then shows the instance list, still empty, under a login PIN.
              </p>
            </li>
            <li>
              <p>
                Press <kbd>n</kbd>, type a name such as <code>work</code> and
                press <kbd>Enter</kbd>. The new instance's configure screen
                opens on <em>+ add a target</em>.
              </p>
            </li>
            <li>
              <p>
                Press <kbd>Enter</kbd> and choose what the target is, such as
                Windows Remote Desktop. Its form takes typing on the row the
                cursor is on, and <kbd>Enter</kbd> keeps the row and moves to
                the next, as <kbd>↓</kbd> does. Fill in every row marked{" "}
                <em>required</em>. The password goes in from the{" "}
                <em>password ref</em> row, typed twice, and is kept encrypted.
              </p>
            </li>
            <li>
              <p>
                <kbd>Enter</kbd> on the last row, <em>Review and save</em>,
                shows the lines this adds to the config, and <kbd>Enter</kbd>{" "}
                again saves them; <kbd>Ctrl+S</kbd> does the same from any row.
                Add more targets with <kbd>n</kbd>, or press <kbd>Esc</kbd> to
                go back to the list.
              </p>
            </li>
            <li>
              <p>
                Press <kbd>s</kbd> to start the instance, and <kbd>o</kbd> to
                open it in your browser once it is <em>running</em>.
              </p>
            </li>
            <li>
              <p>
                Enter the PIN from the access panel. The browser then shows the
                instance's <a href="#starting-a-session">target picker</a>:
                choose the target and press <strong>Start</strong>.
              </p>
            </li>
          </ol>
          <Mockup
            name="tui-list"
            locale="en"
            caption={
              <>
                The list with three instances: <code>work</code> is running,{" "}
                <code>home</code> is stopped, and <code>lab</code> has a config
                that does not parse, which <kbd>Enter</kbd> explains. The access
                panel above them holds the login PIN, and the bottom row the
                most used keys.
              </>
            }
          />
          <Mockup
            name="tui-configure"
            locale="en"
            caption={
              <>
                The configure screen for <code>work</code>, which{" "}
                <kbd>Enter</kbd> opens from the list, with a Windows, a Mac and
                a wlshare target. <kbd>Enter</kbd> edits the selected row here
                too, and since the instance is running, <kbd>r</kbd> restarts it
                onto the saved config.
              </>
            }
          />
          <Mockup
            name="local-instance"
            locale="en"
            caption={
              <>
                The <code>work</code> instance open in a browser at{" "}
                <code>work.zdesk.localhost:52380</code>, in a session on its{" "}
                <code>wayland</code> target. The button at the lower right opens
                zDesk's menu.
              </>
            }
          />
          <h3>Keys</h3>
          <Keys
            head={["Key", "Action"]}
            rows={[
              [["↑", "↓", "k", "j"], "select an instance"],
              [["n"], "create an instance"],
              [
                ["Enter"],
                <>
                  configure it on the TUI's own screens: its targets and their
                  passwords, and the rest of its config, each value checked as
                  its row is left and each save shown line by line before it is
                  written. The same keys work on those screens: <kbd>n</kbd>{" "}
                  adds, <kbd>m</kbd> renames, <kbd>D</kbd> deletes and{" "}
                  <kbd>Esc</kbd> goes back. <kbd>E</kbd> there edits{" "}
                  <code>zdesk.toml</code> in <code>$VISUAL</code> or{" "}
                  <code>$EDITOR</code>(<code>vi</code>, or Notepad on Windows).
                  A config that does not parse is shown with its error, and
                  Enter opens it there; the list marks it <code>invalid</code>.
                  Changes apply when the instance is restarted
                </>,
              ],
              [["s", "x", "r"], "start, stop, restart it"],
              [["a"], "start every stopped one"],
              [
                ["m"],
                "rename a stopped one; it moves to its new name's address",
              ],
              [
                ["D"],
                <>
                  delete a stopped one with everything in its directory, its
                  passwords included, once the word <code>delete</code> is typed
                </>,
              ],
              [["o"], "open a running one in the browser"],
              [["i"], "show its settings"],
              [
                ["R"],
                "rescan the instances directory and reload the TUI settings",
              ],
              [
                ["K", "J"],
                <>
                  move it up or down the list, keeping the order in{" "}
                  <code>tui.toml</code>
                </>,
              ],
              [["d"], "open the instances directory in the file manager"],
              [
                ["E"],
                <>
                  edit the TUI settings, <code>tui.toml</code>, which apply when
                  saved
                </>,
              ],
              [
                ["L"],
                "choose the language of the TUI and the pages it serves; a running instance takes it at its next start",
              ],
              [
                ["P"],
                "show a new login PIN for the next browser, its time started again",
              ],
              [
                ["c"],
                "copy the current login PIN to the clipboard through the terminal (OSC 52, or a tmux buffer)",
              ],
              [["?"], "list every key"],
              [
                ["q"],
                <>
                  stop every instance and quit, asking first while one is
                  running. <kbd>Esc</kbd> only goes back a screen, and never
                  quits
                </>,
              ],
            ]}
          />
          <h3>Instances and their passwords</h3>
          <p>
            Each immediate subdirectory of the instances root is one instance:
          </p>
          <Table
            head={["Platform", "Instances root"]}
            rows={[
              [
                "Linux",
                <>
                  <code>~/.local/share/zdesk/instances</code> (or{" "}
                  <code>$XDG_DATA_HOME/zdesk/instances</code>)
                </>,
              ],
              [
                "macOS",
                <code>~/Library/Application Support/zdesk/instances</code>,
              ],
              ["Windows", <code>%LOCALAPPDATA%\zdesk\instances</code>],
            ]}
          />
          <p>
            <code>--instances-dir</code> chooses another. The root is private to
            your account, because the configs hold credentials. An instance's
            config has the same <code>[branding]</code> and{" "}
            <code>[[targets]]</code> as a gateway's and no <code>[server]</code>{" "}
            block: the TUI owns the port and proxies each subdomain to that
            instance's private Unix socket or named pipe. One TUI uses a root at
            a time; a second one given the same root refuses to start. Keep the
            root on a local disk, not on NFS or another network share: an
            instance keeps its meter in SQLite and relies on file locks, and
            neither works reliably there.
          </p>
          <p>
            The TUI's own settings are <code>tui.toml</code> in the instances
            root. Its <code>language</code> is the TUI's and every page it
            serves (see <a href="#language">Language</a>): where it names none,
            as on the first start, the TUI asks for one before its list, and{" "}
            <kbd>L</kbd> changes it. Its <code>order</code> lists instances by
            name: the TUI and the landing page show those first, in that order,
            and the rest by name after them. <kbd>K</kbd> and <kbd>J</kbd> write
            it as they move an instance, and <kbd>L</kbd> the language, so the
            file rarely needs editing by hand.
          </p>
          <pre>
            <code>{`language = "zh-CN"
order = ["work", "home"]`}</code>
          </pre>
          <p>
            A config that names encrypted passwords needs the master password to
            start (see <a href="#target-passwords">Target passwords</a>). The
            TUI takes it from the keychain, generating one there the first time,
            then hands each worker only the key to its own config. An instance
            config copied from another account's keychain does not open under
            this one: remove its <code>[master]</code>, empty each value under{" "}
            <code>[passwords]</code> (<code>name = ""</code>) so the names its
            targets refer to are still there, and set each password again from
            its target's password ref row (<kbd>Enter</kbd>). The first one
            saved writes a new <code>[master]</code>.
          </p>
          <h3>Logging in with a PIN</h3>
          <Flow
            stages={[
              {
                icon: ICON.pin,
                title: "A PIN is shown",
                body: (
                  <p>
                    Six digits, <code>123-456</code>, in the access panel above
                    the instance list, with the clock time it expires, ten
                    minutes on
                  </p>
                ),
              },
              {
                icon: ICON.browser,
                title: "One browser logs in",
                body: (
                  <p>
                    That login reaches the landing page and every instance,
                    until the TUI quits
                  </p>
                ),
              },
              {
                icon: ICON.key,
                title: (
                  <>
                    <kbd>P</kbd> for the next browser
                  </>
                ),
                body: (
                  <p>
                    A used, expired or withdrawn PIN no longer works; a new one
                    starts its time again
                  </p>
                ),
              },
            ]}
            hops={[
              "entered once, with or without its dash",
              "the panel shows the login in place of the PIN",
            ]}
          />
          <p>
            A browser logs in with a PIN. The TUI's access panel, above the
            instance list, shows a six-digit PIN and the clock time it expires,
            ten minutes after it is generated. The PIN is printed as{" "}
            <code>123-456</code> in a colour of its own, one word for a
            double-click, and <kbd>c</kbd> sends it in that form to the
            clipboard through the terminal (OSC 52), which reaches your own
            clipboard over SSH. Inside tmux it goes into a tmux buffer, which
            tmux passes on to the terminal's clipboard under its default{" "}
            <code>set-clipboard</code> setting. No terminal confirms the write,
            and Apple's Terminal.app drops it, so if a paste does not give the
            PIN, select it instead. The PIN field takes the PIN with or without
            its dash. The PIN is entered once, on whichever page the browser
            opened, the landing page or an instance, and the browser stays
            there. That one login reaches the landing page and every instance. A
            PIN page left open in another tab offers to continue instead once
            you switch back to it.
          </p>
          <p>
            The PIN is one-time: it admits one new browser. Once it has, the
            access panel shows that a browser logged in and when, in place of
            the PIN, and the PIN no longer works. <kbd>P</kbd> shows a new PIN
            for the next browser and starts its time again. After five wrong
            entries the PIN is withdrawn, and every entry is refused until{" "}
            <kbd>P</kbd> shows a new one. The PIN form says which it was: used,
            expired or withdrawn. The PIN guards only new logins. A browser that
            has logged in stays logged in when the PIN is used, expires or is
            replaced, and when its instances restart. Only quitting the TUI logs
            it out.
          </p>
          <p className="warning">
            The PIN keeps out anyone who cannot see the TUI's terminal, with one
            gap. A cookie ignores the port, so another account on the machine
            that serves a page at <code>zdesk.localhost</code>, or a name under
            it, on another port, and gets you to open a link to it, can take a
            logged-in browser's login.{" "}
            <strong>
              Do not run <code>zdesk tui</code> on a machine shared with users
              who must not reach those desktops.
            </strong>
          </p>
          <p>
            The private files and worker endpoints keep credentials from other
            local users. A browser never holds a worker's token: the TUI
            presents it for a logged-in browser. A browser gets in to a gateway
            one of two ways: this PIN, or a served gateway's username and
            password.
          </p>
          <p>
            See{" "}
            <a
              href={repo(
                "docs/architecture.md#local-multi-instance-control-plane",
              )}
            >
              Local multi-instance control plane
            </a>
            . For installing zDesk, see the{" "}
            <a href={`${pagePath("en", "home")}#quick-start`}>quick start</a> or{" "}
            <a href={repo("docs/install.md")}>Installing zDesk</a> in the{" "}
            <a href={REPO}>repository</a>.
          </p>
        </>
      ),
    },
  ],
};

export default guide;
