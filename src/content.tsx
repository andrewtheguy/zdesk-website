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
// `width` and `height` are the recording's, and `seconds` its length. `remote` is the desktop it
// reaches, which the demo page groups them by; keep each remote's demos together, in its order.
export type Remote = "windows" | "mac" | "linux";
export const remotes: Remote[] = ["windows", "mac", "linux"];

export interface Demo {
  id: string;
  remote: Remote;
  video: string;
  width: number;
  height: number;
  seconds: number;
  captions?: boolean;
}

export const demos: Demo[] = [
  {
    id: "ios-to-windows",
    remote: "windows",
    video: "ios-to-windows.mp4",
    width: 1180,
    height: 2556,
    seconds: 117,
  },
  {
    id: "ios-to-windows-vscode",
    remote: "windows",
    video: "ios-to-windows-vscode.mp4",
    width: 1180,
    height: 2556,
    seconds: 84,
  },
  {
    id: "ipad-to-windows",
    remote: "windows",
    video: "ipad-to-windows.mp4",
    width: 2266,
    height: 1488,
    seconds: 93,
  },
  {
    id: "mac-to-windows",
    remote: "windows",
    video: "mac-to-windows-hidpi-audio.mp4",
    width: 3456,
    height: 2234,
    seconds: 99,
    captions: true,
  },
  {
    id: "linux-to-windows",
    remote: "windows",
    video: "linux-to-windows.mp4",
    width: 1920,
    height: 1080,
    seconds: 61,
  },
  {
    id: "windows-to-mac-one-display",
    remote: "mac",
    video: "windows-to-mac-one-display.mp4",
    width: 1920,
    height: 1080,
    seconds: 98,
    captions: true,
  },
  {
    id: "windows-to-mac-two-displays",
    remote: "mac",
    video: "windows-to-mac-two-displays.mp4",
    width: 3840,
    height: 1080,
    seconds: 103,
  },
  {
    id: "ios-to-mac",
    remote: "mac",
    video: "ios-to-mac.mp4",
    width: 1180,
    height: 2556,
    seconds: 151,
  },
  {
    id: "android-to-mac",
    remote: "mac",
    video: "android-to-mac.mp4",
    width: 1080,
    height: 2424,
    seconds: 49,
  },
  {
    id: "linux-to-mac",
    remote: "mac",
    video: "linux-to-mac.mp4",
    width: 1920,
    height: 1080,
    seconds: 59,
  },
  {
    id: "mac-to-linux",
    remote: "linux",
    video: "mac-to-linux-wlshare-hidpi-audio.mp4",
    width: 3456,
    height: 2234,
    seconds: 85,
    captions: true,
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
  // The gallery's heading for the demos reaching each remote, and the link back to the gallery.
  demoRemotes: Record<Remote, string>;
  demoBack: string;
  demos: Record<string, { title: string; caption: string }>;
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
      "Run your own zDesk gateway to access Windows and Mac desktops in a browser. Connect to Linux wlroots desktops through wlshare.",
    nav: { home: "Home", demo: "Demo", guides: "Guides", wlshare: "wlshare" },
    menu: "Navigate",
    language: "Language: ",
    homeTitle: "Remote desktop in a browser",
    tagline: "Access your Windows, Mac and Linux desktops from a browser.",
    intro:
      "Run the lightweight zDesk gateway on a machine that can reach your desktops. Open it in a browser on your computer, phone or tablet and choose a desktop. You don’t need a browser extension or a separate client. Each gateway serves one user and one active session at a time.",
    getStarted: "Get Started",
    seeInAction: "Watch a Demo",
    source: { label: "Source Code", href: REPO },
    rolling:
      "zDesk uses rolling releases. Check your configuration before upgrading.",
    heroVideo: "Controlling a Mac from Chrome on Windows.",
    features: [
      {
        icon: "monitor",
        title: "Built-in sharing on Windows and Mac",
        body: (
          <>
            Enable <strong>Remote Desktop</strong> on Windows 10 or 11, or{" "}
            <strong>Screen Sharing</strong> on your Mac in Standard or High
            Performance mode. Neither host needs an extra agent. Windows Home
            can’t host Remote Desktop sessions.
          </>
        ),
      },
      {
        icon: "terminal",
        title: "Linux with wlshare",
        body: (
          <>
            On a wlroots desktop such as sway or labwc,{" "}
            <a href={en.wlshare}>wlshare</a> adds audio, display selection and
            HiDPI scaling to VNC. Other VNC servers use their own resolution at
            1× without audio. Other RDP servers are untested.
          </>
        ),
      },
      {
        icon: "code",
        title: "A lightweight gateway you can run as a regular user",
        body: (
          <>
            A single Rust executable includes the gateway and web client. Once
            installed, zDesk runs without administrator privileges.
            <sup>
              <a href="#note-code">*</a>
            </sup>{" "}
            The browser decodes video and audio streams directly, keeping
            gateway memory use low.
          </>
        ),
        note: (
          <>
            * The <a href="#quick-start">quick start</a> uses administrator
            privileges to install packages and create directories. Without those
            privileges, build <code>zdesk</code> from source or extract it from
            a package. Store the configuration in a directory you own and use an
            unprivileged port such as the default, 52380.
          </>
        ),
      },
      {
        icon: "globe",
        title: "Desktop and mobile browsers",
        body: (
          <>
            Use Chrome, Edge or Safari on a computer, Chrome on Android or
            Safari on an iPhone or iPad. On touchscreens, use the screen as a
            trackpad, pinch to zoom and type with the on-screen keyboard. See{" "}
            <a href={`${en.guide}#the-client`}>browser support</a> for audio and
            video formats. The web client and control plane offer{" "}
            <a href={`${en.guide}#language`}>
              English, Simplified Chinese and Traditional Chinese
            </a>
            .
          </>
        ),
      },
      {
        icon: "sharp",
        title: "A desktop that fits your window",
        body: (
          <>
            Windows with the default graphics pipeline, Macs in High Performance
            mode and headless wlshare displays match your browser’s window size
            and pixel density. You can open a second display in another tab
            (beta). Macs in Standard mode and physical monitors on wlshare keep
            their own display settings.
          </>
        ),
      },
      {
        icon: "play",
        title: "Sound and clipboard",
        body: (
          <>
            Listen to audio from Windows, a Mac in High Performance mode or
            wlshare. Copy and paste text in both directions. If your browser
            blocks automatic clipboard sync, use the Clipboard panel.
          </>
        ),
      },
    ],
    howHeading: "How it works",
    how: "Your browser connects only to your gateway. You provide the network connection between them. zDesk has no relay service.",
    flow: [
      {
        title: "Your browser",
        body: "Sign in, choose a desktop and select your display settings. The browser decodes the picture and sound.",
      },
      {
        title: "The zDesk gateway",
        body: "The gateway connects to the desktop on your behalf. It encrypts saved desktop passwords with your master password and never sends them to the browser. By default it passes the picture from Windows, a Mac or wlshare to the browser untouched. It sends image tiles of its own only for other VNC servers and a few opt-in settings.",
      },
      {
        title: "Your desktops",
        body: "Windows uses RDP. The gateway connects to Mac Screen Sharing, wlshare and other VNC servers over VNC.",
      },
    ],
    hops: [
      "localhost, an SSH tunnel or your own HTTPS reverse proxy",
      "RDP or VNC",
    ],
    quickStartHeading: "Quick start",
    noCompat: (
      <>
        <strong>Releases can break compatibility.</strong> Configuration keys,
        protocols and features can change or disappear. Pin a version and
        compare your configuration with the new <code>zdesk.example.toml</code>{" "}
        before upgrading.
      </>
    ),
    quickStart: (
      <>
        Use <code>zdesk serve</code> to run one gateway from a configuration
        file. On a desktop, use <code>zdesk tui</code> to manage multiple local
        gateways in a terminal. Choose your gateway’s operating system below and
        replace <code>0.0.x</code> with the version number from{" "}
        <a href={RELEASES}>GitHub releases</a>.
      </>
    ),
    installNotes: {
      linux: (
        <>
          These commands are for Debian 13+ and Ubuntu 24.04+. On arm64, use{" "}
          <code>zdesk-linux-arm64.deb</code> in both commands. RPM packages
          require glibc 2.39 or later.
        </>
      ),
      macos: (
        <>
          On a Mac with Apple silicon, <code>open</code> launches Installer. The
          package is unsigned and hasn’t been notarized, so download it with{" "}
          <code>curl</code> as shown. A browser download would be quarantined.
        </>
      ),
      windows: (
        <>
          Run these commands in PowerShell on 64-bit Windows (x86-64). The
          wizard requests administrator privileges. SmartScreen may prompt you
          because the installer is unsigned.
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
        "For a new installation, run these commands as the user who will run the gateway. They overwrite any existing zdesk.toml.",
      edit: (
        <>
          Under <code>[server]</code>, set <code>site_username</code> for
          browser sign-in and add{" "}
          <code>master_password_file = "master-password"</code>. Replace the
          example <code>[[targets]]</code> with your desktop’s details. Save the
          file before creating the master password.
        </>
      ),
      master: (
        <>
          Enter a new master password when prompted. The command saves it in a
          private file beside the configuration. Paste the printed{" "}
          <code>[master]</code> section into the configuration and save it
          before running the next two commands.
        </>
      ),
      secrets: (
        <>
          For the web login, paste the encrypted bcrypt hash from{" "}
          <code>password hash</code> into <code>site_passwd_hash</code> under{" "}
          <code>[server]</code>. Run <code>password encrypt</code> once per
          desktop. Under <code>[passwords]</code>, use each desktop’s{" "}
          <code>password_ref</code> as the key for its{" "}
          <a href={`${en.guide}#target-passwords`}>encrypted password</a>. The
          example below abbreviates secrets with … and uses sample addresses.
        </>
      ),
      example: (
        <>
          For High Performance Screen Sharing on a Mac with Apple silicon and
          macOS 14 Sonoma or later, set{" "}
          <code>subtype = "ard-high-performance"</code>. Check your{" "}
          <a href={en.guide}>target settings</a>, save the file and start the
          gateway.
        </>
      ),
      steps: (
        <>
          The gateway listens on loopback. Open{" "}
          <code>http://localhost:52380</code> on the gateway machine. From
          another device, use an SSH tunnel to that port or an HTTPS reverse
          proxy. The <a href={`${en.guide}#the-client`}>browser client</a>{" "}
          requires a secure context.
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
          After installation, open a new terminal and start the local control
          plane. To run <code>zdesk serve</code> instead, follow the{" "}
          <a href={`${en.install}#first-configuration`}>
            configuration instructions
          </a>
          .
        </>
      ),
      desktop:
        "On a Linux desktop with a browser and GNOME Keyring or KWallet, you can use the local control plane instead of running zdesk serve.",
      steps: (
        <>
          Choose a language on first launch. Press <kbd>L</kbd> to change it
          later. Press <kbd>n</kbd> to create an instance and add your first
          target. Press <kbd>s</kbd> to start the instance and <kbd>o</kbd> to
          open it in your browser. The control plane is available only on this
          computer at <code>http://zdesk.localhost:52380</code>. Press{" "}
          <kbd>Enter</kbd> to edit an instance, or see{" "}
          <a href={`${en.guide}#local-instances`}>all keyboard shortcuts</a>.
        </>
      ),
    },
    docs: (
      <>
        See <a href={en.install}>Installing zDesk</a> for other packages and
        containers. Follow the <a href={en.guide}>zDesk guide</a> to add
        desktops and start a session, or the{" "}
        <a href={en.wlshareGuide}>wlshare guide</a> to share a Linux desktop.
      </>
    ),
    footer: (
      <>
        zDesk is open source under the <a href={LICENSE}>MIT licence</a>. It is
        still settling its direction, and its rolling releases keep no backward
        compatibility. See the <a href={`${REPO}#readme`}>README</a> for
        compatibility and upgrade notes.
      </>
    ),
    demoTitle: "Demo",
    demoDescription:
      "Watch zDesk sessions from phones, tablets and computers. See how touch controls, multiple displays, HiDPI scaling and audio work in a browser.",
    demoIntro: (
      <>
        These recordings show <a href={pagePath("en", "home")}>zDesk</a> running
        in a browser, with no client installed. Each title lists the device
        running the browser first, followed by the remote desktop. The Windows
        and Mac desktops use their built-in Remote Desktop and Screen Sharing,
        and the Linux desktop runs <a href={en.wlshare}>wlshare</a>.
      </>
    ),
    demoSound: "With sound",
    demoRemotes: {
      windows: "Connect to Windows",
      mac: "Connect to a Mac",
      linux: "Connect to Linux",
    },
    demoBack: "Back to all demos",
    demoNext: {
      text: "Check which features your browser and remote desktop support, or set up your own gateway.",
      compatibility: {
        label: "Compatibility Details",
        href: `${REPO}#server-and-browser-support`,
      },
    },
    demos: {
      "windows-to-mac-one-display": {
        title: "Windows → Mac with one remote virtual display",
        caption:
          "Start a local gateway with zdesk tui and play music from the Mac, then copy text between Windows and the Mac in both directions.",
      },
      "windows-to-mac-two-displays": {
        title: "Windows → Mac with two remote virtual displays",
        caption:
          "Drag a window between two virtual Mac displays, each open in its own browser tab.",
      },
      "ios-to-windows": {
        title: "iOS → Windows",
        caption:
          "Swipe left or right with two fingers in Safari to scroll horizontally on Windows.",
      },
      "ios-to-mac": {
        title: "iOS → Mac",
        caption:
          "Scroll horizontally in a High Performance Screen Sharing session in Safari while watching the network throughput meter.",
      },
      "android-to-mac": {
        title: "Android → Mac",
        caption:
          "Choose the Mac in Chrome on an Android emulator and connect, then use the screen as a trackpad to scroll a web page, pinch to zoom and add to a note with the on-screen keyboard.",
      },
      "ios-to-windows-vscode": {
        title: "iOS → Windows with AI coding agents in Visual Studio Code",
        caption:
          "Use the on-screen keyboard in Safari to type prompts for Claude Code and Codex in the Visual Studio Code terminal.",
      },
      "ipad-to-windows": {
        title: "iPad → Windows at Retina/HiDPI density",
        caption:
          "Use function, navigation and sticky modifier keys on the iPad’s on-screen keyboard while viewing Windows at Retina resolution in Safari.",
      },
      "mac-to-windows": {
        title: "Mac → Windows at Retina/HiDPI density with audio",
        caption:
          "View Windows at the Mac’s Retina resolution and hear Windows audio in the browser.",
      },
      "mac-to-linux": {
        title:
          "Mac → Linux (wlshare on Sway) at Retina/HiDPI density with audio",
        caption:
          "Watch the sway desktop resize as the browser enters and leaves immersive full screen. wlshare streams the desktop audio and matches the Mac’s pixel density.",
      },
      "linux-to-windows": {
        title: "Linux → Windows",
        caption:
          "From Chromium on Debian with sway, type in Notepad, move its window and draw a spiral in Paint.",
      },
      "linux-to-mac": {
        title: "Linux → Mac",
        caption:
          "From Chromium on Debian with sway, open TextEdit using Spotlight, type and move the window, then scroll in Finder.",
      },
    },
    guidesTitle: "Guides",
    guidesDescription:
      "Configure the zDesk gateway, connect to your first desktop and set up wlshare for Linux wlroots desktops.",
    guidesIntro:
      "Start with the zDesk guide to connect to a desktop. For Linux desktops running sway or labwc, also set up wlshare.",
    guides: {
      zdesk: {
        title: "Setting up and using zDesk",
        description:
          "Add Windows, Mac, wlshare and VNC targets, store passwords and start a browser session. Manage multiple local gateways with zdesk tui.",
      },
      wlshare: {
        title: "Setting up and using wlshare",
        description:
          "Install wlshare, choose who can connect and share a wlroots desktop with zDesk or another VNC client. Set up a headless session, displays and audio.",
      },
    },
    readGuide: "Read the Guide",
    guideContents: "On this page",
  },
  "zh-CN": {
    description:
      "自托管 zDesk 网关，在浏览器中连接 Windows 远程桌面、macOS 屏幕共享，或通过 wlshare 访问 Linux 上的 wlroots 桌面。",
    nav: { home: "首页", demo: "演示", guides: "指南", wlshare: "wlshare" },
    menu: "导航",
    language: "语言：",
    homeTitle: "浏览器中的远程桌面",
    tagline: "在浏览器中访问你的 Windows、Mac 和 Linux 桌面。",
    intro:
      "在能连接远程桌面的机器上部署轻量的 zDesk 网关。用电脑、手机或平板电脑的浏览器打开网关页面，选择要连接的桌面即可，无需安装浏览器扩展或客户端。每个网关供一人使用，一次只能有一个活动会话。",
    getStarted: "开始使用",
    seeInAction: "观看演示",
    source: { label: "源代码", href: zhCN.readme },
    rolling: "zDesk 采用滚动发布方式，升级前请检查配置。",
    heroVideo: "在 Windows 上用 Chrome 操作 Mac。",
    features: [
      {
        icon: "monitor",
        title: "使用 Windows 和 Mac 内置的共享功能",
        body: (
          <>
            在 Windows 10 或 11 上启用<strong>远程桌面</strong>，或在 Mac
            上启用标准或高性能模式的<strong>屏幕共享</strong>
            。两者都无需另装代理程序。Windows 家庭版不能作为远程桌面主机。
          </>
        ),
      },
      {
        icon: "terminal",
        title: "通过 wlshare 连接 Linux",
        body: (
          <>
            在 sway、labwc 等基于 wlroots 的桌面上，
            <a href={zhCN.wlshare}>wlshare</a> 为 VNC 增加了音频、显示器选择和
            HiDPI 缩放功能。其他 VNC 服务器按原始分辨率以 1×
            显示，不支持音频。其他 RDP 服务器未经测试。
          </>
        ),
      },
      {
        icon: "code",
        title: "用普通账户运行的轻量网关",
        body: (
          <>
            网关和网页客户端都打包在一个 Rust 可执行文件中。安装后，运行 zDesk
            无需管理员权限。
            <sup>
              <a href="#note-code">*</a>
            </sup>
            浏览器直接解码音视频流，减少了网关的内存占用。
          </>
        ),
        note: (
          <>
            * <a href="#quick-start">快速开始</a>
            中安装软件包和创建目录需要管理员权限。没有这些权限时，可以从源码编译{" "}
            <code>zdesk</code>{" "}
            或从软件包中提取它。将配置保存在自己的目录中，使用默认端口 52380
            等非特权端口。
          </>
        ),
      },
      {
        icon: "globe",
        title: "电脑和移动设备上的浏览器",
        body: (
          <>
            电脑上可用 Chrome、Edge 或 Safari，Android 上可用 Chrome，iPhone 或
            iPad 上可用
            Safari。触摸屏可以当作触控板，支持双指缩放和屏幕键盘。查看
            <a href={`${zhCN.guide}#the-client`}>浏览器支持的音视频格式</a>
            。网页客户端和控制面均提供
            <a href={`${zhCN.guide}#language`}>英语、简体中文和繁体中文</a>。
          </>
        ),
      },
      {
        icon: "sharp",
        title: "桌面随窗口大小调整",
        body: (
          <>
            使用默认图形管道的 Windows、高性能模式下的 Mac 和 wlshare
            的无头显示器会匹配浏览器窗口的大小和像素密度。你还可以在另一个标签页打开第二个显示器（测试版）。标准模式下的
            Mac 和 wlshare 的实体显示器保留原有显示设置。
          </>
        ),
      },
      {
        icon: "play",
        title: "声音与剪贴板",
        body: (
          <>
            你可以收听来自 Windows、高性能模式下的 Mac 或 wlshare
            的音频，也可以在本地和远程桌面之间双向复制粘贴文本。如果浏览器阻止自动同步，请使用剪贴板面板。
          </>
        ),
      },
    ],
    howHeading: "工作原理",
    how: "浏览器只连接你部署的网关。你需要自行确保浏览器能访问网关，zDesk 不提供中继服务。",
    flow: [
      {
        title: "你的浏览器",
        body: "登录后选择桌面和显示设置。浏览器负责解码画面和声音。",
      },
      {
        title: "zDesk 网关",
        body: "网关代你连接桌面。它用主密码加密保存的桌面密码，不会将这些密码发送给浏览器。默认情况下，网关把 Windows、Mac 和 wlshare 的画面原样传给浏览器。只有其他 VNC 服务器和少数需手动启用的设置，才由网关自行编码为图像图块发送。",
      },
      {
        title: "你的桌面",
        body: "Windows 使用 RDP。网关通过 VNC 连接 Mac 屏幕共享、wlshare 和其他 VNC 服务器。",
      },
    ],
    hops: ["localhost、SSH 隧道或你自己的 HTTPS 反向代理", "RDP 或 VNC"],
    quickStartHeading: "快速开始",
    noCompat: (
      <>
        <strong>新版本可能不兼容旧版本。</strong>
        配置项、协议和功能都可能更改或移除。请固定使用选定的版本，升级前对照新版{" "}
        <code>zdesk.example.toml</code> 检查配置。
      </>
    ),
    quickStart: (
      <>
        用 <code>zdesk serve</code>{" "}
        从配置文件启动一个网关。在桌面环境中，也可以用 <code>zdesk tui</code>{" "}
        在终端里管理多个本地网关。请选择网关所在机器的操作系统，并将{" "}
        <code>0.0.x</code> 替换为 <a href={RELEASES}>GitHub 发布页</a>
        上的版本号。
      </>
    ),
    installNotes: {
      linux: (
        <>
          以上命令适用于 Debian 13 及更高版本和 Ubuntu 24.04 及更高版本。在
          arm64 上，两条命令都要改用 <code>zdesk-linux-arm64.deb</code>。RPM
          软件包需要 glibc 2.39 或更高版本。
        </>
      ),
      macos: (
        <>
          在搭载 Apple 芯片的 Mac 上，<code>open</code>{" "}
          会启动安装器。此软件包未经签名，也未通过 Apple
          公证，因此请按上面的命令用 <code>curl</code>{" "}
          下载；用浏览器下载的文件会被隔离。
        </>
      ),
      windows: (
        <>
          在 Windows x86-64 的 PowerShell
          中运行以上命令。安装向导会请求管理员权限。由于安装程序未签名，SmartScreen
          可能会显示提示。
        </>
      ),
    },
    serve: {
      heading: (
        <>
          独立网关：<code>zdesk serve</code>
        </>
      ),
      intro:
        "首次安装时，请用将来运行网关的账户执行以下命令。这些命令会覆盖已有的 zdesk.toml。",
      edit: (
        <>
          在 <code>[server]</code> 下设置网页登录名 <code>site_username</code>
          ，并添加 <code>master_password_file = "master-password"</code>
          。将示例中的 <code>[[targets]]</code>{" "}
          改为你的远程桌面信息。保存文件后再创建主密码。
        </>
      ),
      master: (
        <>
          按提示输入新主密码。命令会将它保存在配置文件旁边，只有你的账户能读取。将输出的{" "}
          <code>[master]</code>{" "}
          段粘贴到配置文件中并保存，再运行接下来的两条命令。
        </>
      ),
      secrets: (
        <>
          将 <code>password hash</code> 输出的网页登录密码的加密 bcrypt 哈希填入{" "}
          <code>[server]</code> 下的 <code>site_passwd_hash</code>
          。每个桌面运行一次 <code>password encrypt</code>。在{" "}
          <code>[passwords]</code> 下，以各桌面的 <code>password_ref</code>{" "}
          为键名，填入对应的
          <a href={`${zhCN.guide}#target-passwords`}>加密密码</a>
          。下例使用示例地址，敏感值用 … 省略。
        </>
      ),
      example: (
        <>
          如果 Mac 搭载 Apple 芯片且运行 macOS 14 Sonoma
          或更高版本，要使用高性能屏幕共享，请设置{" "}
          <code>subtype = "ard-high-performance"</code>。检查
          <a href={zhCN.guide}>目标配置</a>，保存文件并启动网关。
        </>
      ),
      steps: (
        <>
          网关监听回环地址。在网关所在的机器上打开{" "}
          <code>http://localhost:52380</code>
          。从其他设备访问时，请使用通往该端口的 SSH 隧道或 HTTPS 反向代理。
          <a href={`${zhCN.guide}#the-client`}>浏览器客户端</a>需要安全上下文。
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
          安装后，打开新终端并启动本地控制面。如需运行 <code>zdesk serve</code>
          ，请参阅<a href={`${zhCN.install}#首次配置`}>首次配置</a>。
        </>
      ),
      desktop:
        "如果 Linux 桌面上有浏览器和 GNOME Keyring 或 KWallet，可以改用本地控制面，无需另外运行 zdesk serve。",
      steps: (
        <>
          首次启动时选择语言，之后可按 <kbd>L</kbd> 更改。按 <kbd>n</kbd>{" "}
          创建实例并添加第一个目标。按 <kbd>s</kbd> 启动实例，再按 <kbd>o</kbd>{" "}
          在浏览器中打开。控制面仅限本机访问，地址为{" "}
          <code>http://zdesk.localhost:52380</code>。按 <kbd>Enter</kbd>{" "}
          编辑实例，也可以查看
          <a href={`${zhCN.guide}#local-instances`}>全部快捷键</a>。
        </>
      ),
    },
    docs: (
      <>
        其他软件包和容器的安装步骤见<a href={zhCN.install}>安装 zDesk</a>。参阅{" "}
        <a href={zhCN.guide}>zDesk 指南</a>添加桌面并启动会话，或按{" "}
        <a href={zhCN.wlshareGuide}>wlshare 指南</a>共享 Linux 桌面。
      </>
    ),
    footer: (
      <>
        zDesk 采用 <a href={LICENSE}>MIT 许可证</a>
        开源，方向仍在调整中，滚动发布的版本之间不保证向后兼容。兼容性和升级说明见{" "}
        <a href={zhCN.readme}>README</a>。
      </>
    ),
    demoTitle: "演示",
    demoDescription:
      "观看手机、平板电脑和电脑上的 zDesk 会话，了解浏览器中的触控操作、多显示器、HiDPI 缩放和音频。",
    demoIntro: (
      <>
        以下视频录制了在浏览器中使用{" "}
        <a href={pagePath("zh-CN", "home")}>zDesk</a>{" "}
        的过程，录制所用的设备上没有安装任何客户端。标题中，箭头左侧是运行浏览器的设备，右侧是远程桌面。远程
        Windows 和 Mac 使用系统自带的远程桌面和屏幕共享，远程 Linux 桌面运行{" "}
        <a href={zhCN.wlshare}>wlshare</a>。
      </>
    ),
    demoSound: "有声音",
    demoRemotes: {
      windows: "连接到 Windows",
      mac: "连接到 Mac",
      linux: "连接到 Linux",
    },
    demoBack: "返回全部演示",
    demoNext: {
      text: "查看浏览器和远程桌面支持的功能，或开始部署自己的网关。",
      compatibility: {
        label: "兼容性详情",
        href: `${zhCN.readme}#服务器和浏览器支持`,
      },
    },
    demos: {
      "windows-to-mac-one-display": {
        title: "Windows → 带一个远程虚拟显示器的 Mac",
        caption:
          "用 zdesk tui 启动本地网关，播放 Mac 上的音乐，再在 Windows 和 Mac 之间双向复制文本。",
      },
      "windows-to-mac-two-displays": {
        title: "Windows → 带两个远程虚拟显示器的 Mac",
        caption:
          "在两个浏览器标签页中分别打开 Mac 的两个虚拟显示器，将窗口从一个拖到另一个。",
      },
      "ios-to-windows": {
        title: "iOS → Windows",
        caption: "在 Safari 中用双指左右轻扫，在 Windows 桌面上横向滚动。",
      },
      "ios-to-mac": {
        title: "iOS → Mac",
        caption:
          "在 Safari 中通过高性能屏幕共享连接 Mac，横向滚动并查看网络吞吐量。",
      },
      "android-to-mac": {
        title: "Android → Mac",
        caption:
          "在 Android 模拟器的 Chrome 中选择 Mac 并连接，然后把屏幕当作触控板，滚动网页、双指缩放，并用屏幕键盘在备忘中补充内容。",
      },
      "ios-to-windows-vscode": {
        title: "iOS → Windows，在 Visual Studio Code 中使用 AI 编程智能体",
        caption:
          "使用 Safari 的屏幕键盘，在 Visual Studio Code 终端中依次向 Claude Code 和 Codex 输入提示词。",
      },
      "ipad-to-windows": {
        title: "iPad → Windows，Retina/HiDPI 密度",
        caption:
          "在 Safari 中以 Retina 分辨率显示 Windows，使用 iPad 屏幕键盘上的功能键、导航键和粘滞修饰键。",
      },
      "mac-to-windows": {
        title: "Mac → Windows，Retina/HiDPI 密度并带声音",
        caption: "在 Mac 浏览器中以 Retina 分辨率显示 Windows 并播放远程音频。",
      },
      "mac-to-linux": {
        title: "Mac → Linux（Sway 上的 wlshare），Retina/HiDPI 密度并带声音",
        caption:
          "浏览器进入和退出沉浸式全屏时，sway 桌面随窗口调整大小。wlshare 同时传输桌面音频，并匹配 Mac 的像素密度。",
      },
      "linux-to-windows": {
        title: "Linux → Windows",
        caption:
          "在运行 sway 的 Debian 上用 Chromium 连接 Windows，在记事本中输入文字、移动窗口，再用画图绘制螺旋线。",
      },
      "linux-to-mac": {
        title: "Linux → Mac",
        caption:
          "在运行 sway 的 Debian 上用 Chromium 连接 Mac。通过聚焦打开文本编辑，输入文字并移动窗口，然后在访达中滚动。",
      },
    },
    guidesTitle: "指南",
    guidesDescription:
      "配置 zDesk 网关，连接第一个远程桌面，并为 Linux 上的 wlroots 桌面设置 wlshare。",
    guidesIntro:
      "先按 zDesk 指南连接远程桌面。如果远程 Linux 桌面使用 sway 或 labwc，还需要设置 wlshare。",
    guides: {
      zdesk: {
        title: "设置和使用 zDesk",
        description:
          "添加 Windows、Mac、wlshare 和 VNC 目标，保存密码并在浏览器中启动会话。使用 zdesk tui 管理多个本地网关。",
      },
      wlshare: {
        title: "设置和使用 wlshare",
        description:
          "安装 wlshare，设置访问权限，通过 zDesk 或其他 VNC 客户端共享 wlroots 桌面。配置无头会话、显示器和音频。",
      },
    },
    readGuide: "阅读指南",
    guideContents: "本页内容",
  },
  "zh-TW": {
    description:
      "自行架設 zDesk 閘道，在瀏覽器中連線到 Windows 遠端桌面、macOS 螢幕共享，或透過 wlshare 操作 Linux 上的 wlroots 桌面。",
    nav: { home: "首頁", demo: "示範", guides: "指南", wlshare: "wlshare" },
    menu: "導覽",
    language: "語言：",
    homeTitle: "瀏覽器中的遠端桌面",
    tagline: "用瀏覽器操作你的 Windows、Mac 和 Linux 桌面。",
    intro:
      "在能連線到遠端桌面的電腦上架設輕量的 zDesk 閘道。用電腦、手機或平板的瀏覽器開啟閘道網頁，選擇要操作的桌面，無須安裝瀏覽器擴充功能或用戶端。每個閘道供一人使用，一次只能有一個進行中的工作階段。",
    getStarted: "開始使用",
    seeInAction: "觀看示範",
    source: { label: "原始碼", href: zhTW.readme },
    rolling: "zDesk 採滾動式發行，升級前請檢查設定。",
    heroVideo: "在 Windows 上用 Chrome 操作 Mac。",
    features: [
      {
        icon: "monitor",
        title: "使用 Windows 和 Mac 內建的共享功能",
        body: (
          <>
            在 Windows 10 或 11 上啟用<strong>遠端桌面</strong>，或在 Mac
            上以標準或高效能模式啟用<strong>螢幕共享</strong>
            。兩者都無須另外安裝代理程式。Windows 家用版無法作為遠端桌面主機。
          </>
        ),
      },
      {
        icon: "terminal",
        title: "透過 wlshare 連線到 Linux",
        body: (
          <>
            在 sway、labwc 等採用 wlroots 的桌面上，
            <a href={zhTW.wlshare}>wlshare</a> 讓 VNC 支援音訊、顯示器選擇和
            HiDPI 縮放。其他 VNC 伺服器以原始解析度按 1× 顯示，沒有音訊。其他
            RDP 伺服器尚未經過測試。
          </>
        ),
      },
      {
        icon: "code",
        title: "用一般帳號執行的輕量閘道",
        body: (
          <>
            閘道和網頁用戶端都包含在同一個 Rust
            執行檔中。安裝後，使用一般帳號就能執行 zDesk。
            <sup>
              <a href="#note-code">*</a>
            </sup>
            瀏覽器直接解碼影音串流，可減少閘道的記憶體用量。
          </>
        ),
        note: (
          <>
            * <a href="#quick-start">快速入門</a>
            中安裝套件和建立目錄需要管理員權限。若沒有這些權限，可自行編譯{" "}
            <code>zdesk</code>{" "}
            或從套件解壓縮。將設定檔放在自己的目錄下，使用預設的 52380
            等非特權連接埠。
          </>
        ),
      },
      {
        icon: "globe",
        title: "電腦與行動裝置上的瀏覽器",
        body: (
          <>
            電腦可用 Chrome、Edge 或 Safari，Android 可用 Chrome，iPhone 或 iPad
            可用 Safari。觸控螢幕可當作觸控板，支援雙指縮放和螢幕鍵盤。查看
            <a href={`${zhTW.guide}#the-client`}>瀏覽器支援的影音格式</a>
            。網頁用戶端與控制平面都提供
            <a href={`${zhTW.guide}#language`}>英文、簡體中文和繁體中文</a>。
          </>
        ),
      },
      {
        icon: "sharp",
        title: "桌面隨視窗大小調整",
        body: (
          <>
            使用預設圖形管線的 Windows、高效能模式下的 Mac 和 wlshare
            的無頭顯示器會配合瀏覽器視窗的大小與像素密度。你也可以在另一個分頁開啟第二部顯示器（測試版）。標準模式下的
            Mac 和 wlshare 的實體顯示器會沿用原有的顯示設定。
          </>
        ),
      },
      {
        icon: "play",
        title: "音效與剪貼簿",
        body: (
          <>
            你可以聆聽 Windows、高效能模式下的 Mac 或 wlshare
            傳來的音訊，也能在本機與遠端桌面之間雙向複製貼上文字。若瀏覽器封鎖自動同步，請使用剪貼簿面板。
          </>
        ),
      },
    ],
    howHeading: "運作方式",
    how: "瀏覽器只連線到你架設的閘道。請自行設定網路，讓瀏覽器能連上閘道。zDesk 不提供中繼服務。",
    flow: [
      {
        title: "你的瀏覽器",
        body: "登入後選擇桌面和顯示設定。瀏覽器負責解碼畫面與聲音。",
      },
      {
        title: "zDesk 閘道",
        body: "閘道會代你連線到桌面，並用主密碼加密儲存的桌面密碼。這些密碼不會傳到瀏覽器。預設情況下，閘道會把 Windows、Mac 和 wlshare 的畫面原封不動地傳給瀏覽器。只有其他 VNC 伺服器和少數需手動啟用的設定，才由閘道自行編碼成影像圖塊傳送。",
      },
      {
        title: "你的桌面",
        body: "Windows 使用 RDP。閘道透過 VNC 連線到 Mac 螢幕共享、wlshare 和其他 VNC 伺服器。",
      },
    ],
    hops: ["localhost、SSH 通道或你自己的 HTTPS 反向代理伺服器", "RDP 或 VNC"],
    quickStartHeading: "快速入門",
    noCompat: (
      <>
        <strong>新版本可能與舊版不相容。</strong>
        設定項目、通訊協定和功能都可能變更或移除。請固定使用選定的版本，升級前對照新版的{" "}
        <code>zdesk.example.toml</code> 檢查設定。
      </>
    ),
    quickStart: (
      <>
        使用 <code>zdesk serve</code>{" "}
        依設定檔啟動一個閘道。在桌面環境中，也可以用 <code>zdesk tui</code>{" "}
        在終端機管理多個本機閘道。請選擇閘道所在電腦的作業系統，並將{" "}
        <code>0.0.x</code> 換成 <a href={RELEASES}>GitHub 發行頁面</a>
        上的版本號。
      </>
    ),
    installNotes: {
      linux: (
        <>
          以上指令適用於 Debian 13 以上版本和 Ubuntu 24.04 以上版本。在 arm64
          上，兩行指令都要改用 <code>zdesk-linux-arm64.deb</code>。RPM 套件需要
          glibc 2.39 以上版本。
        </>
      ),
      macos: (
        <>
          在配備 Apple 晶片的 Mac 上，<code>open</code>{" "}
          會啟動安裝程式。此套件未經簽署，也未經 Apple 公證，因此請依上述指令用{" "}
          <code>curl</code> 下載；透過瀏覽器下載的檔案會被隔離。
        </>
      ),
      windows: (
        <>
          請在 Windows x86-64 的 PowerShell
          中執行以上指令。安裝精靈會要求管理員權限。由於安裝程式未經簽署，SmartScreen
          可能會顯示提示。
        </>
      ),
    },
    serve: {
      heading: (
        <>
          獨立閘道：<code>zdesk serve</code>
        </>
      ),
      intro:
        "首次安裝時，請以日後執行閘道的帳號執行以下指令。這些指令會覆寫現有的 zdesk.toml。",
      edit: (
        <>
          在 <code>[server]</code> 下設定網頁登入名稱 <code>site_username</code>
          ，並加入 <code>master_password_file = "master-password"</code>
          。將範例的 <code>[[targets]]</code>{" "}
          改成你的遠端桌面資訊。儲存檔案後再建立主密碼。
        </>
      ),
      master: (
        <>
          依提示輸入新的主密碼。指令會將它存放在設定檔所在目錄，只有你的帳號能讀取。將輸出的{" "}
          <code>[master]</code> 區段貼到設定檔並儲存，再執行接下來兩行指令。
        </>
      ),
      secrets: (
        <>
          將 <code>password hash</code> 輸出的網頁登入密碼加密 bcrypt 雜湊值填入{" "}
          <code>[server]</code> 下的 <code>site_passwd_hash</code>
          。每個桌面各執行一次 <code>password encrypt</code>。在{" "}
          <code>[passwords]</code> 下，以各桌面的 <code>password_ref</code>{" "}
          為鍵名，填入對應的
          <a href={`${zhTW.guide}#target-passwords`}>加密密碼</a>
          。下例使用範例位址，機密資料以 … 省略。
        </>
      ),
      example: (
        <>
          若 Mac 配備 Apple 晶片並執行 macOS 14 Sonoma
          或更新版本，要使用高效能螢幕共享，請設定{" "}
          <code>subtype = "ard-high-performance"</code>。檢查
          <a href={zhTW.guide}>目標設定</a>，儲存檔案並啟動閘道。
        </>
      ),
      steps: (
        <>
          閘道監聽回送位址。在閘道所在的電腦上開啟{" "}
          <code>http://localhost:52380</code>
          。從其他裝置連線時，請使用通往該連接埠的 SSH 通道或 HTTPS 反向代理。
          <a href={`${zhTW.guide}#the-client`}>瀏覽器用戶端</a>需要安全環境。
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
          安裝完成後，開啟新的終端機並啟動本機控制平面。若要執行{" "}
          <code>zdesk serve</code>，請參閱
          <a href={`${zhTW.install}#首次設定`}>首次設定</a>。
        </>
      ),
      desktop:
        "若 Linux 桌面已安裝瀏覽器和 GNOME Keyring 或 KWallet，可改用本機控制平面，無須另外執行 zdesk serve。",
      steps: (
        <>
          首次啟動時選擇語言，日後可按 <kbd>L</kbd> 變更。按 <kbd>n</kbd>{" "}
          建立執行個體並新增第一個目標。按 <kbd>s</kbd> 啟動執行個體，再按{" "}
          <kbd>o</kbd> 在瀏覽器中開啟。控制平面僅限本機存取，網址為{" "}
          <code>http://zdesk.localhost:52380</code>。按 <kbd>Enter</kbd>{" "}
          編輯執行個體，也可以查看
          <a href={`${zhTW.guide}#local-instances`}>所有快速鍵</a>。
        </>
      ),
    },
    docs: (
      <>
        其他套件與容器的安裝步驟請見<a href={zhTW.install}>安裝 zDesk</a>。依照{" "}
        <a href={zhTW.guide}>zDesk 指南</a>新增桌面並啟動工作階段，或依照{" "}
        <a href={zhTW.wlshareGuide}>wlshare 指南</a>共享 Linux 桌面。
      </>
    ),
    footer: (
      <>
        zDesk 採用 <a href={LICENSE}>MIT 授權條款</a>
        開放原始碼，方向仍在調整中，滾動發行的版本之間不保證回溯相容。相容性與升級說明請見{" "}
        <a href={zhTW.readme}>README</a>。
      </>
    ),
    demoTitle: "示範",
    demoDescription:
      "觀看手機、平板與電腦上的 zDesk 工作階段，了解瀏覽器中的觸控操作、多螢幕、HiDPI 縮放與音訊。",
    demoIntro: (
      <>
        以下影片示範如何在瀏覽器中使用{" "}
        <a href={pagePath("zh-TW", "home")}>zDesk</a>
        ，錄製所用的裝置上沒有安裝任何用戶端。標題中，箭頭左側是執行瀏覽器的裝置，右側是遠端桌面。遠端
        Windows 和 Mac 使用系統內建的遠端桌面與螢幕共享，遠端 Linux 桌面使用{" "}
        <a href={zhTW.wlshare}>wlshare</a>。
      </>
    ),
    demoSound: "有聲音",
    demoRemotes: {
      windows: "連線至 Windows",
      mac: "連線至 Mac",
      linux: "連線至 Linux",
    },
    demoBack: "回到所有示範",
    demoNext: {
      text: "查看瀏覽器與遠端桌面支援的功能，或開始架設自己的閘道。",
      compatibility: {
        label: "相容性詳細資訊",
        href: `${zhTW.readme}#伺服器與瀏覽器支援`,
      },
    },
    demos: {
      "windows-to-mac-one-display": {
        title: "Windows → 有一個遠端虛擬顯示器的 Mac",
        caption:
          "用 zdesk tui 啟動本機閘道，播放 Mac 上的音樂，再於 Windows 與 Mac 之間雙向複製文字。",
      },
      "windows-to-mac-two-displays": {
        title: "Windows → 有兩個遠端虛擬顯示器的 Mac",
        caption:
          "在兩個瀏覽器分頁分別開啟 Mac 的兩部虛擬顯示器，將視窗從一邊拖到另一邊。",
      },
      "ios-to-windows": {
        title: "iOS → Windows",
        caption: "在 Safari 中用兩指左右滑動，讓 Windows 桌面水平捲動。",
      },
      "ios-to-mac": {
        title: "iOS → Mac",
        caption:
          "在 Safari 中透過高效能螢幕共享連線到 Mac，水平捲動並查看網路傳輸量。",
      },
      "android-to-mac": {
        title: "Android → Mac",
        caption:
          "在 Android 模擬器的 Chrome 中選擇 Mac 並連線，再把螢幕當成觸控式軌跡板，捲動網頁、以兩指縮放，並用螢幕小鍵盤在筆記中加上內容。",
      },
      "ios-to-windows-vscode": {
        title:
          "iOS → Windows，在 Visual Studio Code 中使用 AI 程式設計代理程式",
        caption:
          "用 Safari 的螢幕鍵盤，在 Visual Studio Code 終端機中依序輸入提示詞給 Claude Code 和 Codex。",
      },
      "ipad-to-windows": {
        title: "iPad → Windows，Retina/HiDPI 密度",
        caption:
          "在 Safari 中以 Retina 解析度顯示 Windows，使用 iPad 螢幕鍵盤上的功能鍵、導覽鍵和相黏輔助按鍵。",
      },
      "mac-to-windows": {
        title: "Mac → Windows，Retina/HiDPI 密度並帶聲音",
        caption: "在 Mac 瀏覽器中以 Retina 解析度顯示 Windows 並播放遠端音訊。",
      },
      "mac-to-linux": {
        title: "Mac → Linux（Sway 上的 wlshare），Retina/HiDPI 密度並帶聲音",
        caption:
          "瀏覽器進入和離開沉浸式全螢幕時，sway 桌面會隨視窗調整大小。wlshare 同時傳送桌面音訊，並配合 Mac 的像素密度。",
      },
      "linux-to-windows": {
        title: "Linux → Windows",
        caption:
          "在執行 sway 的 Debian 上用 Chromium 連線到 Windows，在記事本輸入文字、移動視窗，再用小畫家畫出螺旋線。",
      },
      "linux-to-mac": {
        title: "Linux → Mac",
        caption:
          "在執行 sway 的 Debian 上用 Chromium 連線到 Mac。用 Spotlight 開啟「文字編輯」，輸入文字並移動視窗，再到 Finder 捲動。",
      },
    },
    guidesTitle: "指南",
    guidesDescription:
      "設定 zDesk 閘道，連線到第一個遠端桌面，並為 Linux 上的 wlroots 桌面設定 wlshare。",
    guidesIntro:
      "先依照 zDesk 指南連線到遠端桌面。若遠端 Linux 桌面使用 sway 或 labwc，還需要設定 wlshare。",
    guides: {
      zdesk: {
        title: "設定和使用 zDesk",
        description:
          "新增 Windows、Mac、wlshare 和 VNC 目標，儲存密碼並在瀏覽器中啟動工作階段。使用 zdesk tui 管理多個本機閘道。",
      },
      wlshare: {
        title: "設定和使用 wlshare",
        description:
          "安裝 wlshare、設定存取權限，透過 zDesk 或其他 VNC 用戶端共享 wlroots 桌面。設定無頭工作階段、顯示器和音訊。",
      },
    },
    readGuide: "閱讀指南",
    guideContents: "本頁內容",
  },
};
