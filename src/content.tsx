import type { ReactNode } from "react";

export type Locale = "en" | "zh-CN" | "zh-TW";
export type Guide = "zdesk" | "wlshare";
export type Page = "home" | "demo" | "guides" | `${Guide}-guide` | "wlshare";
// The pages the top bar links to; a guide is reached through the guides.
export type NavPage = "home" | "demo" | "guides" | "wlshare";

// A locale's pages live under its prefix: `/`, `/demo`, `/guides`, `/guides/zdesk`,
// `/guides/wlshare` and `/wlshare` for English, `/zh-CN`, `/zh-CN/demo` and so on for the others.
// `short` names the language on a phone's top bar.
export const locales: {
  id: Locale;
  prefix: string;
  label: string;
  short?: string;
}[] = [
  { id: "en", prefix: "", label: "English", short: "EN" },
  { id: "zh-CN", prefix: "/zh-CN", label: "简体中文" },
  { id: "zh-TW", prefix: "/zh-TW", label: "繁體中文" },
];

// Each page's path after the locale's prefix. A locale's home is the prefix itself, `/zh-CN`, and
// English's is `/`.
const PATHS: Record<Page, string> = {
  home: "",
  demo: "/demo",
  guides: "/guides",
  "zdesk-guide": "/guides/zdesk",
  "wlshare-guide": "/guides/wlshare",
  wlshare: "/wlshare",
};

export function pagePath(locale: Locale, page: Page) {
  const { prefix } = locales.find((l) => l.id === locale)!;
  return `${prefix}${PATHS[page]}` || "/";
}

export function localeForPath(pathname: string): Locale {
  return (
    locales.find(
      (l) =>
        l.prefix &&
        (pathname === l.prefix || pathname.startsWith(`${l.prefix}/`)),
    )?.id ?? "en"
  );
}

export const REPO = "https://github.com/andrewtheguy/zdesk";
export const WLSHARE_REPO = "https://github.com/andrewtheguy/wlshare";
const RELEASES = `${REPO}/releases`;
// The quick start installs a version the reader picks, 0.0.x standing for it.
const PINNED = `${RELEASES}/download/v0.0.x`;
const LICENSE = `${REPO}/blob/main/LICENSE`;

export type Platform = "linux" | "macos" | "windows";

// The quick start's install, one per platform: docs/install.md in the zdesk repo gives
// the same downloads, installed from the command line.
// macOS and Windows go on to the local control plane, `zdesk tui`. A platform with
// `configure`, Linux, goes first to a gateway served from its own config, as docs/install.md's
// First configuration has it, since the control plane needs a desktop's browser and keychain.
export const installs: {
  id: Platform;
  label: string;
  command: string;
  configure?: string;
}[] = [
  {
    id: "linux",
    label: "Linux",
    command: `curl -fsSLO ${PINNED}/zdesk-linux-amd64.deb
sudo apt install ./zdesk-linux-amd64.deb`,
    configure: `sudo install -d -m 700 -o "$(id -un)" -g "$(id -gn)" /etc/zdesk /var/lib/zdesk
sudo install -m 600 -o "$(id -un)" -g "$(id -gn)" \\
  /usr/share/doc/zdesk/zdesk.example.toml /etc/zdesk/zdesk.toml
\${EDITOR:-vi} /etc/zdesk/zdesk.toml`,
  },
  {
    id: "macos",
    label: "macOS",
    command: `curl -fsSLO ${PINNED}/zdesk-macos-arm64.pkg
open zdesk-macos-arm64.pkg`,
  },
  {
    id: "windows",
    label: "Windows",
    command: `Invoke-WebRequest ${PINNED}/zdesk-windows-x86_64.msi -OutFile zdesk-windows-x86_64.msi
start zdesk-windows-x86_64.msi`,
  },
];

// The served gateway's config once the quick start has been followed, without the example's
// comments: one target for each of Windows, a Mac and wlshare. `zdesk check-config` takes it
// with the elided values filled in.
export const SERVED_CONFIG = `[server]
site_username = "admin"
site_passwd_hash = "$ZD;1;AES-256-GCM;…"
master_password_file = "master-password"

[master]
salt = "…"
check = "…"

[passwords]
windows = "$ZD;1;AES-256-GCM;…"
mac = "$ZD;1;AES-256-GCM;…"
linux = "$ZD;1;AES-256-GCM;…"

[[targets]]
name = "windows"
protocol = "rdp"
host = "192.0.2.10"
username = "Administrator"
password_ref = "windows"

[[targets]]
name = "mac"
protocol = "vnc"
subtype = "ard"
host = "192.0.2.11"
username = "me"
password_ref = "mac"

[[targets]]
name = "linux"
protocol = "vnc"
subtype = "wlshare"
host = "192.0.2.12"
username = "me"
password_ref = "linux"`;

export const HERO_VIDEO = {
  video: "/videos/windows-to-mac-in-chrome.mp4",
  poster: "/videos/windows-to-mac-in-chrome.jpg",
  width: 800,
  height: 686,
};

// Each demo's poster is a frame of it beside the video, `<video>.jpg`. A demo with sound has a
// caption file per locale beside its video, `<video>.<locale>.vtt`, describing the sound.
// `width` and `height` are the recording's, and `seconds` its length.
export interface Demo {
  id: string;
  video: string;
  width: number;
  height: number;
  seconds: number;
  captions?: boolean;
}

export const demos: Demo[] = [
  {
    id: "windows-to-mac-one-display",
    video: "windows-to-mac-one-display.mp4",
    width: 1920,
    height: 1080,
    seconds: 98,
    captions: true,
  },
  {
    id: "windows-to-mac-two-displays",
    video: "windows-to-mac-two-displays.mp4",
    width: 3840,
    height: 1080,
    seconds: 103,
  },
  {
    id: "ios-to-windows",
    video: "ios-to-windows.mp4",
    width: 1180,
    height: 2556,
    seconds: 117,
  },
  {
    id: "ios-to-mac",
    video: "ios-to-mac.mp4",
    width: 1180,
    height: 2556,
    seconds: 151,
  },
  {
    id: "ios-to-windows-vscode",
    video: "ios-to-windows-vscode.mp4",
    width: 1180,
    height: 2556,
    seconds: 84,
  },
  {
    id: "ipad-to-windows",
    video: "ipad-to-windows.mp4",
    width: 2266,
    height: 1488,
    seconds: 93,
  },
  {
    id: "mac-to-windows",
    video: "mac-to-windows-hidpi-audio.mp4",
    width: 3456,
    height: 2234,
    seconds: 99,
    captions: true,
  },
  {
    id: "mac-to-linux",
    video: "mac-to-linux-wlshare-hidpi-audio.mp4",
    width: 3456,
    height: 2234,
    seconds: 85,
    captions: true,
  },
  {
    id: "linux-to-windows",
    video: "linux-to-windows.mp4",
    width: 1920,
    height: 1080,
    seconds: 61,
  },
  {
    id: "linux-to-mac",
    video: "linux-to-mac.mp4",
    width: 1920,
    height: 1080,
    seconds: 59,
  },
];

export type FeatureIcon =
  "monitor" | "terminal" | "globe" | "sharp" | "play" | "code";

export interface Content {
  description: string;
  nav: Record<NavPage, string>;
  // The label of the page menu a phone's top bar collapses the page links into.
  menu: string;
  // Read before the current language's name, as the language menu's name says it: hidden from
  // sight, so the name holds the very words shown, the short form where that is what shows.
  language: string;
  // The home page's title, after the site name.
  homeTitle: string;
  tagline: string;
  intro: string;
  getStarted: string;
  seeInAction: string;
  source: { label: string; href: string };
  rolling: string;
  heroVideo: string;
  // A note goes to the footer as note-<icon>, which the body marks with a link to it.
  features: {
    icon: FeatureIcon;
    title: string;
    body: ReactNode;
    note?: ReactNode;
  }[];
  howHeading: string;
  how: string;
  // The browser, the gateway and the desktops, in that order, and what joins each to the next.
  flow: { title: string; body: ReactNode }[];
  hops: [string, string];
  quickStartHeading: string;
  noCompat: ReactNode;
  quickStart: ReactNode;
  installNotes: Record<Platform, ReactNode>;
  serve: {
    heading: ReactNode;
    intro: ReactNode;
    edit: ReactNode;
    master: ReactNode;
    secrets: ReactNode;
    example: ReactNode;
    steps: ReactNode;
  };
  tui: {
    heading: ReactNode;
    intro: ReactNode;
    desktop: ReactNode;
    steps: ReactNode;
  };
  docs: ReactNode;
  footer: ReactNode;
  demoTitle: string;
  demoDescription: string;
  // The demo page is zDesk's: its wlshare recordings are zDesk sessions too.
  demoIntro: ReactNode;
  // Marks a demo recorded with the remote's sound.
  demoSound: string;
  // What the demos show, then where to go from them.
  demoNext: { text: string; compatibility: { label: string; href: string } };
  demos: Record<string, { title: string; caption?: string }>;
  // The guides' index: its heading, description and the line under the heading.
  guidesTitle: string;
  guidesDescription: string;
  guidesIntro: string;
  // Each guide's title and description, on its own page and on the index.
  guides: Record<Guide, { title: string; description: string }>;
  // A link into a guide: on the index, and on the home and wlshare pages.
  readGuide: string;
  // Heads a guide's table of contents.
  guideContents: string;
}

function docs(locale: Locale) {
  const suffix = locale === "en" ? "" : `.${locale}`;
  return {
    readme: `${REPO}/blob/main/README${suffix}.md`,
    guide: pagePath(locale, "zdesk-guide"),
    install: `${REPO}/blob/main/docs/install${suffix}.md`,
    wlshare: pagePath(locale, "wlshare"),
    wlshareGuide: pagePath(locale, "wlshare-guide"),
  };
}

const en = docs("en");
const zhCN = docs("zh-CN");
const zhTW = docs("zh-TW");

export const content: Record<Locale, Content> = {
  en: {
    description:
      "Remote desktop in a browser, for Windows' own Remote Desktop, macOS's built-in Screen Sharing, and Linux through wlshare, our own VNC server for wlroots compositors.",
    nav: { home: "Home", demo: "Demo", guides: "Guides", wlshare: "wlshare" },
    menu: "Navigate",
    language: "Language: ",
    homeTitle: "Remote desktop in a browser",
    tagline:
      "Remote desktop in a browser, for Windows' and macOS's own remote desktop servers, and for Linux through wlshare.",
    intro:
      "A browser on Windows, macOS, Linux, iOS or Android is all it takes to reach your desktops, with no plugins or client software. zDesk is a lightweight gateway you run next to your machines. It is self-hosted and single-user, with one active session at a time, and supplies no relay: you reach it on localhost, through an SSH tunnel or behind an HTTPS reverse proxy of your own.",
    getStarted: "Get Started",
    seeInAction: "See It in Action",
    source: { label: "Source Code", href: REPO },
    rolling:
      "zDesk is on a rolling release: the latest release is the current one.",
    heroVideo: "A Mac's Screen Sharing in a Chrome tab on Windows.",
    features: [
      {
        icon: "monitor",
        title: "Built for Windows' and macOS's own servers",
        body: (
          <>
            Windows 10 and 11's own <strong>Remote Desktop</strong> (Home
            editions cannot host it), over RDP with its modern graphics
            pipeline, and macOS's built-in <strong>Screen Sharing</strong> in
            both its Standard and High Performance modes. The host needs no
            agent or other software installed, only its own sharing switched on.
          </>
        ),
      },
      {
        icon: "terminal",
        title: "Linux through wlshare",
        body: (
          <>
            Our own VNC server for wlroots compositors,{" "}
            <a href={en.wlshare}>wlshare</a>, gives zDesk what plain VNC lacks:
            screen density, sound and a choice of outputs. A plain VNC server
            connects through the protocol's baseline, at 1x and with no sound;
            another RDP server may work but is not tested against.
          </>
        ),
      },
      {
        icon: "code",
        title: "A lightweight, unprivileged gateway",
        body: (
          <>
            One Rust binary serving one session at a time, and once installed it
            runs as an ordinary user account, with no root or administrator
            rights.
            <sup>
              <a href="#note-code">*</a>
            </sup>{" "}
            Where the remote's picture and sound are passed through, the browser
            decodes them, so the gateway holds no decoder for them and its
            memory footprint stays low. zDesk is free and open source under the{" "}
            <a href={LICENSE}>MIT licence</a>.
          </>
        ),
        note: (
          <>
            * The <a href="#quick-start">quick start</a> asks for administrator
            rights once, to install the package and create its directories. For
            a gateway that never needs them, compile the zdesk binary from
            source or unpack it from a release package yourself, keep its config
            in a directory your account owns, and run it on an unprivileged
            port, such as the default 52380.
          </>
        ),
      },
      {
        icon: "globe",
        title: "Your desktops from anywhere",
        body: (
          <>
            The client is the web page the gateway serves, so your desktops are
            not tied to one device or place: wherever a browser can reach the
            gateway, you have your machines. Chrome, Edge or Safari on a
            desktop, Chrome on Android, and Safari on an iPhone or iPad, with no
            client to install. On a phone or tablet, fingers act as a trackpad,
            with pinch zoom and a soft keyboard. Which pictures and sound a
            browser decodes depends on its WebCodecs support; see{" "}
            <a href={`${en.guide}#the-client`}>The client</a>. The page and the
            control plane are in English, Simplified Chinese or Traditional
            Chinese, as their <a href={`${en.guide}#language`}>language</a>{" "}
            setting says.
          </>
        ),
      },
      {
        icon: "sharp",
        title: "Sharp at its true size",
        body: (
          <>
            Windows, a High Performance Mac and wlshare's headless outputs
            follow the browser window at its screen density, so a Retina or
            HiDPI display shows them sharp and at their true size, with a second
            display (beta) in a tab of its own. A Standard Mac shows its
            displays at the density it reports, a monitor on wlshare keeps its
            own mode, and plain VNC shows at 1x and the server's own size.
          </>
        ),
      },
      {
        icon: "play",
        title: "The remote's own picture, decoded in the browser",
        body: (
          <>
            Where the host provides its own picture, it is passed through
            untouched and decoded in the browser, with the clipboard in both
            directions and, from Windows, a High Performance Mac and wlshare,
            the remote's sound.
          </>
        ),
      },
    ],
    howHeading: "How it works",
    how: "The browser talks only to the gateway, and the gateway talks to each desktop in its own protocol: RDP, VNC or wlshare.",
    flow: [
      {
        title: "Your browser",
        body: "The web page the gateway serves is the whole client. You sign in, pick a desktop and how to show it, and the page decodes its picture and sound right in the browser.",
      },
      {
        title: "The zDesk gateway",
        body: "It runs on a machine of yours, one session at a time. The desktops' passwords stay in its config, encrypted under a master password, and never reach the browser. A picture the remote makes itself passes through untouched; any other is sent as image tiles.",
      },
      {
        title: "Your desktops",
        body: "Windows' own Remote Desktop, macOS's built-in Screen Sharing, wlshare on Linux, or another VNC server, through the protocol's baseline. Windows and macOS need nothing installed, only their own sharing switched on.",
      },
    ],
    hops: [
      "localhost, an SSH tunnel or your own HTTPS reverse proxy",
      "RDP, VNC or wlshare",
    ],
    quickStartHeading: "Quick start",
    noCompat: (
      <>
        <strong>No backward compatibility.</strong> A release may change or
        remove a configuration key, the protocol or a feature, with nothing that
        reads the old form. Install a specific version and stay on it until you
        choose to upgrade; before you do, check your config against the{" "}
        <code>zdesk.example.toml</code> the new release ships.
      </>
    ),
    quickStart: (
      <>
        zDesk runs either as a <strong>served gateway</strong>,{" "}
        <code>zdesk serve</code>, from a config you write, or under the{" "}
        <strong>control plane</strong>, <code>zdesk tui</code>, a terminal
        interface that runs gateways on the machine you use, each with its own
        config. The Linux tab shows both, and the macOS and Windows tabs the
        control plane. Pick a version from the <a href={RELEASES}>releases</a>{" "}
        and put its number in place of <code>0.0.x</code>:
      </>
    ),
    installNotes: {
      linux: (
        <>
          On Debian 13 or Ubuntu 24.04 and later. On an arm64 host, use{" "}
          <code>zdesk-linux-arm64.deb</code>; the release also has an{" "}
          <code>.rpm</code> for <code>dnf</code>.
        </>
      ),
      macos: (
        <>
          On a Mac with Apple silicon; <code>open</code> starts Installer with
          the package. The package is unsigned, so fetch it with{" "}
          <code>curl</code> as shown rather than in a browser, which quarantines
          the download.
        </>
      ),
      windows: (
        <>
          On Windows x86-64, from PowerShell; <code>start</code> opens the
          install wizard, which asks for administrator rights. The package is
          unsigned, so SmartScreen asks before it runs.
        </>
      ),
    },
    serve: {
      heading: (
        <>
          Served gateway: <code>zdesk serve</code>
        </>
      ),
      intro:
        "Once it is installed, create the config as the account that will run the gateway and open it to edit:",
      edit: (
        <>
          Set the web login's username in <code>[server].site_username</code>,
          set <code>master_password_file = "master-password"</code> under{" "}
          <code>[server]</code>, and replace the example{" "}
          <code>[[targets]]</code> entry with the remote desktop to reach. The
          web login's password is kept as a bcrypt hash and the target's as
          itself, both encrypted under a master password (see{" "}
          <a href={`${en.guide}#target-passwords`}>Target passwords</a>):
        </>
      ),
      master: (
        <>
          <code>password master create</code> asks for a new master password,
          writes it to that file, readable by you alone, and prints a{" "}
          <code>[master]</code> block. Paste it into the config before going on,
          since the next two commands read it:
        </>
      ),
      secrets: (
        <>
          <code>password hash</code> prints the web login's password as an
          encrypted bcrypt hash, pasted as <code>site_passwd_hash</code> under{" "}
          <code>[server]</code>; and <code>password encrypt</code> prints one
          value, so run it once for each target, added under{" "}
          <code>[passwords]</code> by the name its <code>password_ref</code>{" "}
          gives. Without the example's comments, the finished config reads like
          this, here with a Windows, a Mac and a wlshare target:
        </>
      ),
      example: (
        <>
          For a Mac in High Performance mode (Apple silicon and macOS Sonoma 14
          or later), set <code>subtype = "ard-high-performance"</code>; the{" "}
          <a href={en.guide}>guide</a> covers setting up each kind of target.
          Then start the gateway:
        </>
      ),
      steps: (
        <>
          It listens on loopback, at <code>http://localhost:52380</code>. The
          page needs a secure context, so from another machine reach it through
          an SSH tunnel to that port or a TLS-terminating reverse proxy; see{" "}
          <a href={`${en.guide}#the-client`}>The client</a>.
        </>
      ),
    },
    tui: {
      heading: (
        <>
          Control plane: <code>zdesk tui</code>
        </>
      ),
      intro: (
        <>
          A served gateway runs here too, set up as{" "}
          <a href={`${en.install}#first-configuration`}>First configuration</a>{" "}
          in Installing zDesk has it. For the control plane, open a new terminal
          once it is installed and start it; it runs gateways on this machine,
          each with its own config:
        </>
      ),
      desktop:
        "On a Linux desktop, with a browser and a keychain (GNOME Keyring or KWallet) on the same machine, the control plane can run gateways instead, each with its own config:",
      steps: (
        <>
          It listens on loopback only, at{" "}
          <code>http://zdesk.localhost:52380</code>. On its first start it asks
          for its language, which <kbd>L</kbd> changes later. Press <kbd>n</kbd>{" "}
          to create an instance and add its first target on the screens that
          open, <kbd>e</kbd> to configure it later, <kbd>s</kbd> to start it and{" "}
          <kbd>o</kbd> to open it in the browser.{" "}
          <a href={`${en.guide}#local-instances`}>Local instances</a> lists
          every key.
        </>
      ),
    },
    docs: (
      <>
        The <a href={en.guide}>zDesk guide</a> covers the browser client,
        starting a session and setting up Windows, Mac, wlshare and VNC targets,
        and the <a href={en.wlshareGuide}>wlshare guide</a> setting up and using
        wlshare on a Linux desktop; <a href={en.install}>Installing zDesk</a>,
        with the <a href={REPO}>source code on GitHub</a>, covers every
        platform.
      </>
    ),
    footer: (
      <>
        zDesk is under the <a href={LICENSE}>MIT licence</a>. It is released on
        a rolling basis, still settling its direction, and keeps no backward
        compatibility between releases; see the{" "}
        <a href={`${REPO}#readme`}>README</a>.
      </>
    ),
    demoTitle: "Demo",
    demoDescription:
      "zDesk sessions recorded from a browser: Windows to a Mac on one or two virtual displays, iOS to Windows, including AI coding agents in Visual Studio Code, and to a Mac, an iPad to Windows at Retina/HiDPI density, a Mac to Windows and to Linux at Retina/HiDPI density with sound, and Linux to Windows and to a Mac.",
    demoIntro: (
      <>
        <a href={pagePath("en", "home")}>zDesk</a> puts your remote desktops in
        a browser tab: a lightweight gateway you run yourself, with no client to
        install. Below are zDesk sessions recorded from a browser, to Windows'
        own Remote Desktop, a Mac's Screen Sharing and wlshare on Linux. The
        wlshare recordings are zDesk sessions too, zDesk being the only client
        of wlshare's private extensions; wlshare itself has{" "}
        <a href={en.wlshare}>a page of its own</a>.
      </>
    ),
    demoSound: "With sound",
    demoNext: {
      text: "Each recording is a live zDesk session in a browser, with no client installed on the device it was recorded from.",
      compatibility: {
        label: "Compatibility Details",
        href: `${REPO}#server-and-browser-support`,
      },
    },
    demos: {
      "windows-to-mac-one-display": {
        title: "Windows → Mac with one remote virtual display",
      },
      "windows-to-mac-two-displays": {
        title: "Windows → Mac with two remote virtual displays",
        caption:
          "Two remote virtual displays shown in separate browser tabs, with a window dragged across displays right between the two tabs.",
      },
      "ios-to-windows": {
        title: "iOS → Windows",
        caption:
          "Safari on iOS connected to Windows' own Remote Desktop, scrolling horizontally with a two-finger swipe left or right.",
      },
      "ios-to-mac": {
        title: "iOS → Mac",
        caption:
          "Safari on iOS connected to a Mac's High Performance Screen Sharing, scrolling horizontally, with the network throughput meter shown.",
      },
      "ios-to-windows-vscode": {
        title: "iOS → Windows with AI coding agents in Visual Studio Code",
        caption:
          "Safari on iOS connected to Windows' own Remote Desktop, typing on the soft keyboard into the AI agents Claude Code and then Codex in Visual Studio Code's terminal.",
      },
      "ipad-to-windows": {
        title: "iPad → Windows at Retina/HiDPI density",
        caption:
          "Safari on an iPad connected to Windows' own Remote Desktop at the iPad's Retina/HiDPI density, typing on the soft keyboard with its function, navigation and sticky modifier keys.",
      },
      "mac-to-windows": {
        title: "Mac → Windows at Retina/HiDPI density with audio",
        caption:
          "Windows' own Remote Desktop shown at the Mac's Retina/HiDPI density, with the remote's sound playing in the browser.",
      },
      "mac-to-linux": {
        title:
          "Mac → Linux (wlshare on Sway) at Retina/HiDPI density with audio",
        caption:
          "Sway through wlshare, shown at the Mac's Retina/HiDPI density, with the remote's sound, and the remote desktop resizing to follow the browser into and out of immersive full screen.",
      },
      "linux-to-windows": {
        title: "Linux → Windows",
        caption:
          "Chromium on Debian Linux under sway connected to Windows' own Remote Desktop at the browser window's size, typing in Notepad, dragging its window and drawing a spiral in Paint.",
      },
      "linux-to-mac": {
        title: "Linux → Mac",
        caption:
          "Chromium on Debian Linux under sway connected to a Mac's Screen Sharing on a virtual display at the browser window's size, opening TextEdit from Spotlight, typing in it and dragging its window, then scrolling in Finder.",
      },
    },
    guidesTitle: "Guides",
    guidesDescription:
      "The guides to zDesk and to wlshare: setting up and using the gateway once it is installed, and wlshare, the VNC server for wlroots desktops that zDesk reaches Linux through.",
    guidesIntro:
      "Setting up and using the zDesk gateway, and wlshare on the Linux desktops it reaches.",
    guides: {
      zdesk: {
        title: "Setting up and using zDesk",
        description:
          "Setting up and using zDesk once the gateway is installed: the browser client, starting a session, target passwords, setting up Windows, Mac, wlshare and VNC targets, the camera and microphone, and the local control plane.",
      },
      wlshare: {
        title: "Setting up and using wlshare",
        description:
          "Setting up and using wlshare on a wlroots desktop: installing it, who may connect, connecting through zDesk, a headless desktop up at boot, outputs, a desktop at the console too, sound, the camera and microphone, the keyboard, the picture, and another VNC client as a fallback.",
      },
    },
    readGuide: "Read the Guide",
    guideContents: "On this page",
  },
  "zh-CN": {
    description:
      "在浏览器中使用远程桌面，连接 Windows 自带的远程桌面、macOS 内置的屏幕共享，以及 Linux 上的 wlshare，这是我们自己为 wlroots 合成器编写的 VNC 服务器。",
    nav: { home: "首页", demo: "演示", guides: "指南", wlshare: "wlshare" },
    menu: "导航",
    language: "语言：",
    homeTitle: "浏览器中的远程桌面",
    tagline:
      "在浏览器中使用远程桌面，连接 Windows 和 macOS 自带的远程桌面服务器，以及 Linux 上的 wlshare。",
    intro:
      "在 Windows、macOS、Linux、iOS 或 Android 上，只要有浏览器就能访问你的桌面，无需插件或客户端软件。zDesk 是一个轻量网关，运行在你的机器旁边。它由你自行托管，供单个用户使用，一次只有一个活动会话，也不提供中继：你需要通过 localhost、SSH 隧道或你自己的 HTTPS 反向代理来访问它。",
    getStarted: "开始使用",
    seeInAction: "观看实际效果",
    source: { label: "源代码", href: zhCN.readme },
    rolling: "zDesk 采用滚动发布：最新发布就是当前版本。",
    heroVideo: "Windows 上 Chrome 标签页中的 Mac 屏幕共享。",
    features: [
      {
        icon: "monitor",
        title: "为 Windows 和 macOS 自带的服务器打造",
        body: (
          <>
            Windows 10 和 11 自带的<strong>远程桌面</strong>
            （家庭版不能作为主机），通过 RDP 及其现代图形管道；以及 macOS 内置的
            <strong>屏幕共享</strong>
            ，标准和高性能两种模式都支持。主机无需安装代理程序或其他软件，只需打开系统自带的共享功能。
          </>
        ),
      },
      {
        icon: "terminal",
        title: "通过 wlshare 连接 Linux",
        body: (
          <>
            <a href={zhCN.wlshare}>wlshare</a> 是我们自己为 wlroots 合成器编写的
            VNC 服务器，它为 zDesk 补上了普通 VNC
            所缺少的功能：屏幕密度、声音和输出选择。普通 VNC
            服务器通过该协议的基础功能连接，以 1x 显示且没有声音；其他 RDP
            服务器也许可用，但未经测试。
          </>
        ),
      },
      {
        icon: "code",
        title: "轻量、无需特权的网关",
        body: (
          <>
            一个 Rust
            二进制文件，一次服务一个会话；安装后以普通用户账户运行，无需 root
            或管理员权限
            <sup>
              <a href="#note-code">*</a>
            </sup>
            。远程的画面和声音直通时由浏览器解码，网关无需为它们保留解码器，因此内存占用很低。zDesk
            是自由开源软件，采用 <a href={LICENSE}>MIT 许可证</a>。
          </>
        ),
        note: (
          <>
            * <a href="#quick-start">快速开始</a>
            中的安装需要一次管理员权限，用于安装软件包并创建其目录。若要完全无需特权，请自行从源代码编译
            zdesk
            二进制文件，或从发布的软件包中解出，将配置放在你的账户拥有的目录中，并在非特权端口（例如默认的
            52380）上运行。
          </>
        ),
      },
      {
        icon: "globe",
        title: "随时随地访问你的桌面",
        body: (
          <>
            客户端就是网关提供的网页，因此你的桌面不局限于某一台设备或某个地点：只要浏览器能访问网关，就能使用你的机器。桌面上的
            Chrome、Edge 或 Safari，Android 上的 Chrome，以及 iPhone 或 iPad
            上的
            Safari，均无需安装客户端。在手机或平板上，手指就像触控板，并支持双指缩放和软键盘。浏览器能解码哪些画面和声音取决于它对
            WebCodecs 的支持，见<a href={`${zhCN.guide}#the-client`}>客户端</a>
            。页面和控制面可以使用英语、简体中文或繁体中文，由其
            <a href={`${zhCN.guide}#language`}>语言</a>设置决定。
          </>
        ),
      },
      {
        icon: "sharp",
        title: "按真实尺寸清晰显示",
        body: (
          <>
            Windows、高性能模式的 Mac 和 wlshare
            的无头输出以浏览器窗口的屏幕密度跟随窗口大小，因此在 Retina 或 HiDPI
            显示器上清晰且按真实尺寸显示；第二个显示器（测试版）可在单独的标签页中显示。标准模式的
            Mac 按其报告的密度显示其显示器，wlshare
            上的显示器保持其自身的模式，普通 VNC 则以 1x
            和服务器自身的尺寸显示。
          </>
        ),
      },
      {
        icon: "play",
        title: "远程自身的画面，在浏览器中解码",
        body: (
          <>
            主机提供自身画面时，画面原样传递并在浏览器中解码，同时支持双向剪贴板；Windows、高性能模式的
            Mac 和 wlshare 还会传来远程的声音。
          </>
        ),
      },
    ],
    howHeading: "工作原理",
    how: "浏览器只与网关通信，网关再以各桌面自己的协议连接它们：RDP、VNC 或 wlshare。",
    flow: [
      {
        title: "你的浏览器",
        body: "网关提供的网页就是完整的客户端。登录后选择要连接的桌面及其显示方式，网页直接在浏览器中解码桌面的画面和声音。",
      },
      {
        title: "zDesk 网关",
        body: "它运行在你自己的一台机器上，同一时间只有一个会话。各桌面的密码保存在它的配置中，用主密码加密，从不发送到浏览器。远程自身生成的画面原样传递，其他画面则以图像图块发送。",
      },
      {
        title: "你的桌面",
        body: "Windows 自带的远程桌面、macOS 内置的屏幕共享、Linux 上的 wlshare，或通过该协议基础功能连接的其他 VNC 服务器。Windows 和 macOS 无需安装任何软件，只需打开它们自带的共享功能。",
      },
    ],
    hops: [
      "localhost、SSH 隧道或你自己的 HTTPS 反向代理",
      "RDP、VNC 或 wlshare",
    ],
    quickStartHeading: "快速开始",
    noCompat: (
      <>
        <strong>不保证向后兼容。</strong>
        任何版本都可能更改或移除某个配置项、协议或某项功能，且不再读取旧的写法。请安装一个指定版本，并一直使用它，直到你决定升级；升级前，请对照新版本附带的{" "}
        <code>zdesk.example.toml</code> 检查你的配置。
      </>
    ),
    quickStart: (
      <>
        zDesk 有两种运行方式：作为<strong>独立网关</strong>（
        <code>zdesk serve</code>）运行，读取你自己编写的配置；或在
        <strong>控制面</strong>（<code>zdesk tui</code>
        ）下运行，这是一个终端界面，在你使用的机器上运行网关，每个网关都有自己的配置。Linux
        标签页介绍了这两种方式，macOS 和 Windows 标签页介绍控制面。从
        <a href={RELEASES}>发布列表</a>中选一个版本，用它的版本号替换{" "}
        <code>0.0.x</code>：
      </>
    ),
    installNotes: {
      linux: (
        <>
          适用于 Debian 13 或 Ubuntu 24.04 及更高版本。在 arm64 主机上请使用{" "}
          <code>zdesk-linux-arm64.deb</code>；发布中也提供供 <code>dnf</code>{" "}
          使用的 <code>.rpm</code>。
        </>
      ),
      macos: (
        <>
          适用于 Apple 芯片的 Mac；<code>open</code>{" "}
          会用“安装器”打开该软件包。该软件包未签名，因此请如上用{" "}
          <code>curl</code> 下载，而不要用浏览器下载，浏览器下载的文件会被隔离。
        </>
      ),
      windows: (
        <>
          适用于 Windows x86-64，在 PowerShell 中执行；<code>start</code>{" "}
          会打开安装向导，向导会请求管理员权限。该软件包未签名，因此 SmartScreen
          会在运行前询问。
        </>
      ),
    },
    serve: {
      heading: (
        <>
          独立网关：<code>zdesk serve</code>
        </>
      ),
      intro: "安装完成后，以将要运行网关的账户创建配置，然后打开它进行编辑：",
      edit: (
        <>
          在 <code>[server].site_username</code> 中设置网页登录的用户名，在{" "}
          <code>[server]</code> 下设置{" "}
          <code>master_password_file = "master-password"</code>，并把示例中的{" "}
          <code>[[targets]]</code>{" "}
          条目替换为要连接的远程桌面。网页登录的密码保存为 bcrypt
          哈希，目标的密码保存为密码本身，两者都在主密码之下加密（见
          <a href={`${zhCN.guide}#target-passwords`}>目标密码</a>）：
        </>
      ),
      master: (
        <>
          <code>password master create</code>{" "}
          询问新的主密码，把它写入该文件（只有你能读取），并输出一个{" "}
          <code>[master]</code>{" "}
          块。请先把它粘贴到配置中再继续，因为接下来的两个命令要读取它：
        </>
      ),
      secrets: (
        <>
          <code>password hash</code> 输出网页登录密码经加密的 bcrypt 哈希，作为{" "}
          <code>[server]</code> 下的 <code>site_passwd_hash</code> 粘贴；
          <code>password encrypt</code>{" "}
          每次输出一个值：为每个目标各运行一次，添加到 <code>[passwords]</code>{" "}
          下，键名为目标的 <code>password_ref</code>
          。去掉示例中的注释后，完成的配置如下，这里有一个 Windows 目标、一个
          Mac 目标和一个 wlshare 目标：
        </>
      ),
      example: (
        <>
          对于高性能模式的 Mac（Apple 芯片，macOS Sonoma 14 或更高版本），请设置{" "}
          <code>subtype = "ard-high-performance"</code>；
          <a href={zhCN.guide}>指南</a>介绍了如何设置每一种目标。然后启动网关：
        </>
      ),
      steps: (
        <>
          它监听回环地址，位于 <code>http://localhost:52380</code>
          。该页面需要安全上下文，因此从其他机器访问时，请通过到该端口的 SSH
          隧道或终止 TLS 的反向代理；详见
          <a href={`${zhCN.guide}#the-client`}>客户端</a>。
        </>
      ),
    },
    tui: {
      heading: (
        <>
          控制面：<code>zdesk tui</code>
        </>
      ),
      intro: (
        <>
          这里也可以运行独立网关，按照“安装 zDesk”中的
          <a href={`${zhCN.install}#首次配置`}>首次配置</a>
          进行设置。若使用控制面，请在安装完成后打开一个新的终端并启动它；它在本机运行网关，每个网关都有自己的配置：
        </>
      ),
      desktop:
        "在 Linux 桌面上，浏览器和密钥环（GNOME Keyring 或 KWallet）都在本机，也可以改用控制面来运行网关，每个网关都有自己的配置：",
      steps: (
        <>
          它只监听回环地址，位于 <code>http://zdesk.localhost:52380</code>
          。首次启动时它会询问使用哪种语言，之后可按 <kbd>L</kbd> 更改。按{" "}
          <kbd>n</kbd> 创建实例，并在随后打开的界面上添加它的第一个目标；之后按{" "}
          <kbd>e</kbd> 配置它，按 <kbd>s</kbd> 启动实例，按 <kbd>o</kbd>{" "}
          在浏览器中打开它。
          <a href={`${zhCN.guide}#local-instances`}>本地实例</a>列出了所有按键。
        </>
      ),
    },
    docs: (
      <>
        <a href={zhCN.guide}>zDesk 指南</a>
        介绍浏览器客户端、如何启动会话，以及如何设置 Windows、Mac、wlshare 和
        VNC 目标，<a href={zhCN.wlshareGuide}>wlshare 指南</a>介绍如何在 Linux
        桌面上设置和使用 wlshare；<a href={zhCN.install}>安装 zDesk</a> 与
        GitHub 上的<a href={zhCN.readme}>源代码</a>放在一起，涵盖所有平台。
      </>
    ),
    footer: (
      <>
        zDesk 采用 <a href={LICENSE}>MIT 许可证</a>
        ，以滚动方式发布，方向仍在调整中，版本之间不保证向后兼容；详见{" "}
        <a href={zhCN.readme}>README</a>。
      </>
    ),
    demoTitle: "演示",
    demoDescription:
      "从浏览器录制的 zDesk 会话：Windows 连接带一个或两个虚拟显示器的 Mac，iOS 连接 Windows（包括在 Visual Studio Code 中使用 AI 编程智能体）和 Mac，iPad 以 Retina/HiDPI 密度连接 Windows，Mac 以 Retina/HiDPI 密度带声音连接 Windows 和 Linux，以及 Linux 连接 Windows 和 Mac。",
    demoIntro: (
      <>
        <a href={pagePath("zh-CN", "home")}>zDesk</a>{" "}
        把你的远程桌面放进浏览器标签页：一个由你自行运行的轻量网关，无需安装客户端。以下是从浏览器录制的
        zDesk 会话，连接 Windows 自带的远程桌面、Mac 的屏幕共享，以及 Linux 上的
        wlshare。其中的 wlshare 录像同样是 zDesk 会话，因为 zDesk 是 wlshare
        私有扩展的唯一客户端；wlshare 本身另有
        <a href={zhCN.wlshare}>专门的页面</a>。
      </>
    ),
    demoSound: "有声音",
    demoNext: {
      text: "每段录像都是在浏览器中进行的真实 zDesk 会话，录制所用的设备上没有安装任何客户端。",
      compatibility: {
        label: "兼容性详情",
        href: `${zhCN.readme}#服务器和浏览器支持`,
      },
    },
    demos: {
      "windows-to-mac-one-display": {
        title: "Windows → 带一个远程虚拟显示器的 Mac",
      },
      "windows-to-mac-two-displays": {
        title: "Windows → 带两个远程虚拟显示器的 Mac",
        caption:
          "两个远程虚拟显示器分别显示在不同的浏览器标签页中，窗口可以在两个标签页之间直接跨显示器拖动。",
      },
      "ios-to-windows": {
        title: "iOS → Windows",
        caption:
          "iOS 上的 Safari 连接 Windows 自带的远程桌面，双指左右滑动即可水平滚动。",
      },
      "ios-to-mac": {
        title: "iOS → Mac",
        caption:
          "iOS 上的 Safari 连接 Mac 的高性能模式屏幕共享，支持水平滚动，并显示网络吞吐量指示。",
      },
      "ios-to-windows-vscode": {
        title: "iOS → Windows，在 Visual Studio Code 中使用 AI 编程智能体",
        caption:
          "iOS 上的 Safari 连接 Windows 自带的远程桌面，用软键盘在 Visual Studio Code 的终端中先后向 AI 智能体 Claude Code 和 Codex 输入。",
      },
      "ipad-to-windows": {
        title: "iPad → Windows，Retina/HiDPI 密度",
        caption:
          "iPad 上的 Safari 以 iPad 的 Retina/HiDPI 密度连接 Windows 自带的远程桌面，用带功能键、导航键和粘滞修饰键的软键盘输入。",
      },
      "mac-to-windows": {
        title: "Mac → Windows，Retina/HiDPI 密度并带声音",
        caption:
          "以 Mac 的 Retina/HiDPI 密度显示 Windows 自带的远程桌面，并在浏览器中播放远程的声音。",
      },
      "mac-to-linux": {
        title: "Mac → Linux（Sway 上的 wlshare），Retina/HiDPI 密度并带声音",
        caption:
          "以 Mac 的 Retina/HiDPI 密度显示 Sway 上的 wlshare，带远程的声音，进入和退出沉浸式全屏时远程桌面会随浏览器调整大小。",
      },
      "linux-to-windows": {
        title: "Linux → Windows",
        caption:
          "Debian Linux 的 sway 中的 Chromium 以浏览器窗口的大小连接 Windows 自带的远程桌面，在记事本中输入、拖动它的窗口，并在画图中画一个螺旋。",
      },
      "linux-to-mac": {
        title: "Linux → Mac",
        caption:
          "Debian Linux 的 sway 中的 Chromium 以浏览器窗口的大小连接 Mac 屏幕共享的虚拟显示器，从聚焦搜索打开文本编辑，在其中输入并拖动它的窗口，再在访达中滚动。",
      },
    },
    guidesTitle: "指南",
    guidesDescription:
      "zDesk 和 wlshare 的指南：网关安装好之后如何设置和使用它，以及如何设置和使用 wlshare，即 zDesk 连接 Linux 所经由的、面向 wlroots 桌面的 VNC 服务器。",
    guidesIntro:
      "设置和使用 zDesk 网关，以及在它连接的 Linux 桌面上设置和使用 wlshare。",
    guides: {
      zdesk: {
        title: "设置和使用 zDesk",
        description:
          "网关安装好之后如何设置和使用 zDesk：浏览器客户端、启动会话、目标密码、设置 Windows、Mac、wlshare 和 VNC 目标、摄像头和麦克风，以及本地控制面。",
      },
      wlshare: {
        title: "设置和使用 wlshare",
        description:
          "在 wlroots 桌面上设置和使用 wlshare：安装、谁可以连接、通过 zDesk 连接、开机即启动的无头桌面、输出、也在控制台使用的桌面、声音、摄像头和麦克风、键盘、画面，以及作为备用的其他 VNC 客户端。",
      },
    },
    readGuide: "阅读指南",
    guideContents: "本页内容",
  },
  "zh-TW": {
    description:
      "在瀏覽器中使用遠端桌面，連線 Windows 內建的遠端桌面、macOS 內建的螢幕共享，以及 Linux 上的 wlshare，這是我們自己為 wlroots 合成器撰寫的 VNC 伺服器。",
    nav: { home: "首頁", demo: "示範", guides: "指南", wlshare: "wlshare" },
    menu: "導覽",
    language: "語言：",
    homeTitle: "瀏覽器中的遠端桌面",
    tagline:
      "在瀏覽器中使用遠端桌面，連線 Windows 和 macOS 內建的遠端桌面伺服器，以及 Linux 上的 wlshare。",
    intro:
      "在 Windows、macOS、Linux、iOS 或 Android 上，只要有瀏覽器就能存取你的桌面，不需要外掛程式或用戶端軟體。zDesk 是一個輕量閘道，執行在你的電腦旁邊。它由你自行架設，供單一使用者使用，一次只有一個進行中的工作階段，也不提供中繼：你需要透過 localhost、SSH 通道或你自己的 HTTPS 反向代理伺服器來連線。",
    getStarted: "開始使用",
    seeInAction: "觀看實際效果",
    source: { label: "原始碼", href: zhTW.readme },
    rolling: "zDesk 採用滾動發行：最新發行版就是目前的版本。",
    heroVideo: "在 Windows 的 Chrome 分頁中顯示 Mac 的螢幕共享。",
    features: [
      {
        icon: "monitor",
        title: "為 Windows 和 macOS 內建的伺服器打造",
        body: (
          <>
            Windows 10 和 11 內建的<strong>遠端桌面</strong>
            （家用版無法作為主機），透過 RDP 及其新式圖形管線；以及 macOS 內建的
            <strong>螢幕共享</strong>
            ，標準和高效能兩種模式都支援。主機不需要安裝代理程式或其他軟體，只要開啟系統內建的共享功能即可。
          </>
        ),
      },
      {
        icon: "terminal",
        title: "透過 wlshare 連線 Linux",
        body: (
          <>
            <a href={zhTW.wlshare}>wlshare</a> 是我們自己為 wlroots 合成器撰寫的
            VNC 伺服器，為 zDesk 補足一般 VNC
            缺少的功能：螢幕密度、聲音和輸出選擇。一般 VNC
            伺服器透過該協定的基本功能連線，以 1x 顯示且沒有聲音；其他 RDP
            伺服器或許可用，但未經測試。
          </>
        ),
      },
      {
        icon: "code",
        title: "輕量、不需特殊權限的閘道",
        body: (
          <>
            一個 Rust
            執行檔，一次服務一個工作階段；安裝後以一般使用者帳戶執行，不需要
            root 或系統管理員權限
            <sup>
              <a href="#note-code">*</a>
            </sup>
            。遠端的畫面和聲音直通時由瀏覽器解碼，閘道不需要為它們保留解碼器，因此記憶體用量很低。zDesk
            是自由的開放原始碼軟體，採用 <a href={LICENSE}>MIT 授權條款</a>。
          </>
        ),
        note: (
          <>
            * <a href="#quick-start">快速入門</a>
            中的安裝需要一次系統管理員權限，用來安裝套件並建立其目錄。若要完全不需特殊權限，請自行從原始碼編譯
            zdesk
            執行檔，或從發行的套件中取出，將設定放在你的帳戶擁有的目錄中，並在非特殊權限的連接埠（例如預設的
            52380）上執行。
          </>
        ),
      },
      {
        icon: "globe",
        title: "隨時隨地存取你的桌面",
        body: (
          <>
            用戶端就是閘道提供的網頁，因此你的桌面不侷限於某一台裝置或某個地點：只要瀏覽器能連到閘道，就能使用你的電腦。桌面上的
            Chrome、Edge 或 Safari，Android 上的 Chrome，以及 iPhone 或 iPad
            上的
            Safari，都不需要安裝用戶端。在手機或平板上，手指就像觸控板，並支援雙指縮放和螢幕鍵盤。瀏覽器能解碼哪些畫面和聲音，取決於它對
            WebCodecs 的支援，請見
            <a href={`${zhTW.guide}#the-client`}>用戶端</a>
            。頁面和控制平面可以使用英文、簡體中文或繁體中文，由其
            <a href={`${zhTW.guide}#language`}>語言</a>設定決定。
          </>
        ),
      },
      {
        icon: "sharp",
        title: "以真實尺寸清晰顯示",
        body: (
          <>
            Windows、高效能模式的 Mac 和 wlshare
            的無頭輸出以瀏覽器視窗的螢幕密度跟隨視窗大小，因此在 Retina 或 HiDPI
            顯示器上清晰且以真實尺寸顯示；第二個顯示器（Beta
            版）可在獨立的分頁中顯示。標準模式的 Mac
            以其回報的密度顯示其顯示器，wlshare 上的顯示器保持其本身的模式，一般
            VNC 則以 1x 和伺服器本身的尺寸顯示。
          </>
        ),
      },
      {
        icon: "play",
        title: "遠端自身的畫面，在瀏覽器中解碼",
        body: (
          <>
            主機提供自身畫面時，畫面原封不動地傳遞並在瀏覽器中解碼，同時支援雙向剪貼簿；Windows、高效能模式的
            Mac 和 wlshare 還會傳來遠端的聲音。
          </>
        ),
      },
    ],
    howHeading: "運作方式",
    how: "瀏覽器只與閘道通訊，閘道再以各桌面本身的協定連線到它們：RDP、VNC 或 wlshare。",
    flow: [
      {
        title: "你的瀏覽器",
        body: "閘道提供的網頁就是完整的用戶端。登入後選擇要連線的桌面及其顯示方式，網頁會直接在瀏覽器中解碼桌面的畫面和聲音。",
      },
      {
        title: "zDesk 閘道",
        body: "它在你自己的一台電腦上執行，同一時間只有一個工作階段。各桌面的密碼儲存在它的設定中，以主密碼加密，絕不會傳到瀏覽器。遠端自行產生的畫面原封不動地傳遞，其他畫面則以影像圖塊傳送。",
      },
      {
        title: "你的桌面",
        body: "Windows 內建的遠端桌面、macOS 內建的螢幕共享、Linux 上的 wlshare，或透過該協定基本功能連線的其他 VNC 伺服器。Windows 和 macOS 不需要安裝任何軟體，只要開啟它們本身的分享功能。",
      },
    ],
    hops: [
      "localhost、SSH 通道或你自己的 HTTPS 反向代理伺服器",
      "RDP、VNC 或 wlshare",
    ],
    quickStartHeading: "快速入門",
    noCompat: (
      <>
        <strong>不保證回溯相容。</strong>
        任何版本都可能變更或移除某個設定項、協定或某項功能，且不再讀取舊的寫法。請安裝一個指定的版本，並持續使用它，直到你決定升級為止；升級前，請對照新版本隨附的{" "}
        <code>zdesk.example.toml</code> 檢查你的設定。
      </>
    ),
    quickStart: (
      <>
        zDesk 有兩種執行方式：作為<strong>獨立閘道</strong>（
        <code>zdesk serve</code>）執行，讀取你自己撰寫的設定；或在
        <strong>控制平面</strong>（<code>zdesk tui</code>
        ）下執行，這是一個終端機介面，在你使用的電腦上執行閘道，每個閘道都有自己的設定。Linux
        分頁介紹了這兩種方式，macOS 和 Windows 分頁介紹控制平面。從
        <a href={RELEASES}>發行版清單</a>中挑選一個版本，以它的版本號碼取代{" "}
        <code>0.0.x</code>：
      </>
    ),
    installNotes: {
      linux: (
        <>
          適用於 Debian 13 或 Ubuntu 24.04 及更新版本。在 arm64 主機上請改用{" "}
          <code>zdesk-linux-arm64.deb</code>；發行版中也提供給 <code>dnf</code>{" "}
          使用的 <code>.rpm</code>。
        </>
      ),
      macos: (
        <>
          適用於搭載 Apple 晶片的 Mac；<code>open</code>{" "}
          會以「安裝程式」開啟此套件。此套件未經簽署，因此請如上用{" "}
          <code>curl</code> 下載，不要透過瀏覽器下載，瀏覽器下載的檔案會被隔離。
        </>
      ),
      windows: (
        <>
          適用於 Windows x86-64，在 PowerShell 中執行；<code>start</code>{" "}
          會開啟安裝精靈，精靈會要求系統管理員權限。此套件未經簽署，因此
          SmartScreen 會在執行前詢問。
        </>
      ),
    },
    serve: {
      heading: (
        <>
          獨立閘道：<code>zdesk serve</code>
        </>
      ),
      intro: "安裝完成後，以將要執行閘道的帳戶建立設定，然後開啟它進行編輯：",
      edit: (
        <>
          在 <code>[server].site_username</code> 中設定網頁登入的使用者名稱，在{" "}
          <code>[server]</code> 下設定{" "}
          <code>master_password_file = "master-password"</code>，並把範例中的{" "}
          <code>[[targets]]</code>{" "}
          項目換成要連線的遠端桌面。網頁登入的密碼儲存為 bcrypt
          雜湊，目標的密碼儲存為密碼本身，兩者都在主密碼之下加密（請見
          <a href={`${zhTW.guide}#target-passwords`}>目標密碼</a>）：
        </>
      ),
      master: (
        <>
          <code>password master create</code>{" "}
          詢問新的主密碼，把它寫入該檔案（只有你能讀取），並輸出一個{" "}
          <code>[master]</code>{" "}
          區塊。請先把它貼到設定中再繼續，因為接下來的兩個指令會讀取它：
        </>
      ),
      secrets: (
        <>
          <code>password hash</code> 輸出網頁登入密碼經加密的 bcrypt 雜湊，作為{" "}
          <code>[server]</code> 下的 <code>site_passwd_hash</code> 貼上；
          <code>password encrypt</code>{" "}
          每次輸出一個值：為每個目標各執行一次，加到 <code>[passwords]</code>{" "}
          下，鍵名為目標的 <code>password_ref</code>
          。拿掉範例中的註解後，完成的設定如下，這裡有一個 Windows 目標、一個
          Mac 目標和一個 wlshare 目標：
        </>
      ),
      example: (
        <>
          若是高效能模式的 Mac（Apple 晶片，macOS Sonoma 14 或更新版本），請設定{" "}
          <code>subtype = "ard-high-performance"</code>；
          <a href={zhTW.guide}>指南</a>說明了如何設定每一種目標。然後啟動閘道：
        </>
      ),
      steps: (
        <>
          它監聽回送位址，位於 <code>http://localhost:52380</code>
          。此網頁需要安全環境，因此從其他電腦存取時，請透過連到該連接埠的 SSH
          通道或終止 TLS 的反向代理伺服器；詳見
          <a href={`${zhTW.guide}#the-client`}>用戶端</a>。
        </>
      ),
    },
    tui: {
      heading: (
        <>
          控制平面：<code>zdesk tui</code>
        </>
      ),
      intro: (
        <>
          這裡也可以執行獨立閘道，依照「安裝 zDesk」中的
          <a href={`${zhTW.install}#首次設定`}>首次設定</a>
          進行設定。若使用控制平面，請在安裝完成後開啟一個新的終端機並啟動它；它在本機執行閘道，每個閘道都有自己的設定：
        </>
      ),
      desktop:
        "在 Linux 桌面上，瀏覽器和金鑰圈（GNOME Keyring 或 KWallet）都在本機，也可以改用控制平面來執行閘道，每個閘道都有自己的設定：",
      steps: (
        <>
          它只監聽回送位址，位於 <code>http://zdesk.localhost:52380</code>
          。第一次啟動時它會詢問要使用哪種語言，之後可按 <kbd>
            L
          </kbd> 變更。按 <kbd>n</kbd>{" "}
          建立執行個體，並在隨後開啟的畫面上新增它的第一個目標；之後按{" "}
          <kbd>e</kbd> 設定它，按 <kbd>s</kbd> 啟動執行個體，按 <kbd>o</kbd>{" "}
          在瀏覽器中開啟它。
          <a href={`${zhTW.guide}#local-instances`}>本機執行個體</a>
          列出了所有按鍵。
        </>
      ),
    },
    docs: (
      <>
        <a href={zhTW.guide}>zDesk 指南</a>
        說明瀏覽器用戶端、如何啟動工作階段，以及如何設定 Windows、Mac、wlshare
        和 VNC 目標，<a href={zhTW.wlshareGuide}>wlshare 指南</a>說明如何在
        Linux 桌面上設定和使用 wlshare；<a href={zhTW.install}>安裝 zDesk</a> 與
        GitHub 上的<a href={zhTW.readme}>原始碼</a>放在一起，涵蓋所有平台。
      </>
    ),
    footer: (
      <>
        zDesk 採用 <a href={LICENSE}>MIT 授權條款</a>
        ，以滾動方式發行，方向仍在調整中，版本之間不保證回溯相容；詳見{" "}
        <a href={zhTW.readme}>README</a>。
      </>
    ),
    demoTitle: "示範",
    demoDescription:
      "從瀏覽器錄製的 zDesk 工作階段：Windows 連線到有一個或兩個虛擬顯示器的 Mac，iOS 連線到 Windows（包括在 Visual Studio Code 中使用 AI 程式設計代理程式）和 Mac，iPad 以 Retina/HiDPI 密度連線到 Windows，Mac 以 Retina/HiDPI 密度帶聲音連線到 Windows 和 Linux，以及 Linux 連線到 Windows 和 Mac。",
    demoIntro: (
      <>
        <a href={pagePath("zh-TW", "home")}>zDesk</a>{" "}
        把你的遠端桌面放進瀏覽器分頁：一個由你自行執行的輕量閘道，不需要安裝用戶端。以下是從瀏覽器錄製的
        zDesk 工作階段，連線到 Windows 內建的遠端桌面、Mac 的螢幕共享，以及
        Linux 上的 wlshare。其中的 wlshare 錄影同樣是 zDesk 工作階段，因為 zDesk
        是 wlshare 私有擴充的唯一用戶端；wlshare 本身另有
        <a href={zhTW.wlshare}>專屬頁面</a>。
      </>
    ),
    demoSound: "有聲音",
    demoNext: {
      text: "每段錄影都是在瀏覽器中進行的真實 zDesk 工作階段，錄製所用的裝置上沒有安裝任何用戶端。",
      compatibility: {
        label: "相容性詳細資訊",
        href: `${zhTW.readme}#伺服器與瀏覽器支援`,
      },
    },
    demos: {
      "windows-to-mac-one-display": {
        title: "Windows → 有一個遠端虛擬顯示器的 Mac",
      },
      "windows-to-mac-two-displays": {
        title: "Windows → 有兩個遠端虛擬顯示器的 Mac",
        caption:
          "兩個遠端虛擬顯示器分別顯示在不同的瀏覽器分頁中，視窗可以在兩個分頁之間直接跨顯示器拖曳。",
      },
      "ios-to-windows": {
        title: "iOS → Windows",
        caption:
          "iOS 上的 Safari 連線到 Windows 內建的遠端桌面，雙指左右滑動即可水平捲動。",
      },
      "ios-to-mac": {
        title: "iOS → Mac",
        caption:
          "iOS 上的 Safari 連線到 Mac 的高效能模式螢幕共享，支援水平捲動，並顯示網路傳輸量指示。",
      },
      "ios-to-windows-vscode": {
        title:
          "iOS → Windows，在 Visual Studio Code 中使用 AI 程式設計代理程式",
        caption:
          "iOS 上的 Safari 連線到 Windows 內建的遠端桌面，用螢幕鍵盤在 Visual Studio Code 的終端機中先後向 AI 代理程式 Claude Code 和 Codex 輸入。",
      },
      "ipad-to-windows": {
        title: "iPad → Windows，Retina/HiDPI 密度",
        caption:
          "iPad 上的 Safari 以 iPad 的 Retina/HiDPI 密度連線到 Windows 內建的遠端桌面，用有功能鍵、導覽鍵和相黏輔助按鍵的螢幕鍵盤輸入。",
      },
      "mac-to-windows": {
        title: "Mac → Windows，Retina/HiDPI 密度並帶聲音",
        caption:
          "以 Mac 的 Retina/HiDPI 密度顯示 Windows 內建的遠端桌面，並在瀏覽器中播放遠端的聲音。",
      },
      "mac-to-linux": {
        title: "Mac → Linux（Sway 上的 wlshare），Retina/HiDPI 密度並帶聲音",
        caption:
          "以 Mac 的 Retina/HiDPI 密度顯示 Sway 上的 wlshare，帶有遠端的聲音，進入和離開沉浸式全螢幕時，遠端桌面會隨瀏覽器調整大小。",
      },
      "linux-to-windows": {
        title: "Linux → Windows",
        caption:
          "Debian Linux 的 sway 中的 Chromium 以瀏覽器視窗的大小連線到 Windows 內建的遠端桌面，在記事本中輸入、拖曳它的視窗，並在小畫家中畫一個螺旋。",
      },
      "linux-to-mac": {
        title: "Linux → Mac",
        caption:
          "Debian Linux 的 sway 中的 Chromium 以瀏覽器視窗的大小連線到 Mac 螢幕共享的虛擬顯示器，從 Spotlight 打開「文字編輯」，在其中輸入並拖曳它的視窗，再在 Finder 中捲動。",
      },
    },
    guidesTitle: "指南",
    guidesDescription:
      "zDesk 和 wlshare 的指南：閘道安裝好之後如何設定和使用，以及如何設定和使用 wlshare，也就是 zDesk 用來連線 Linux 的 wlroots 桌面 VNC 伺服器。",
    guidesIntro:
      "設定和使用 zDesk 閘道，以及在它所連線的 Linux 桌面上設定和使用 wlshare。",
    guides: {
      zdesk: {
        title: "設定和使用 zDesk",
        description:
          "閘道安裝好之後如何設定和使用 zDesk：瀏覽器用戶端、啟動工作階段、目標密碼、設定 Windows、Mac、wlshare 和 VNC 目標、攝影機和麥克風，以及本機控制平面。",
      },
      wlshare: {
        title: "設定和使用 wlshare",
        description:
          "在 wlroots 桌面上設定和使用 wlshare：安裝、誰可以連線、透過 zDesk 連線、開機即啟動的無頭桌面、輸出、主控台上的桌面、聲音、攝影機和麥克風、鍵盤、畫面，以及作為備用的其他 VNC 用戶端。",
      },
    },
    readGuide: "閱讀指南",
    guideContents: "本頁內容",
  },
};
