import type { ReactNode } from "react";
import type { Locale } from "../content";

// Screens drawn in the page rather than captured: zDesk's target picker, its Throughput view, its
// session menu and Clipboard panel, and TigerVNC's dialogs, in their own looks. zDesk's are in each
// locale's words, as the page shows them with its language set to that locale: the zdesk
// frontend's, in frontend/src/i18n/. TigerVNC's dialogs are in their own English in every locale.
// Each is text, so a reader can select it and a screen reader reads it, its choices as read-only
// radio buttons and checkboxes; and a change to the screen is a change here, not a new capture.

// One choice under a target: a radio button or a checkbox, ticked or not, with the choices under it
// where it has them (a ticked sound's formats, a chosen kind's pictures).
interface Choice {
  label: string;
  checked?: boolean;
  under?: Choice[];
}

// A row of a target's options: what the session will have where it is no choice, choices under a
// heading, or a checkbox of its own.
type Row =
  | { stated: string; label: string }
  | { heading: string; radios: Choice[] }
  | { checkbox: Choice };

interface PickerScreen {
  brand: string;
  target: string;
  meta: string;
  rows: Row[];
}

// The picker's words in each locale, the page's own for that language.
const WORDS = {
  en: {
    heading: "Pick a target",
    size: "Size",
    windowSize: "This window's size",
    sound: "Sound",
    camera: "Camera (experimental)",
    microphone: "Microphone (experimental)",
    passthrough: "Passthrough",
    alwaysPassed: "Always passed through",
    graphics: "Graphics",
    highQuality: "High quality",
    fullScreen: "H.264 full screen (beta)",
    region: "H.264 region (alpha)",
    picture: "Picture",
    adaptive: "Adaptive",
    video: "Video",
    yuv444: "Video 4:4:4 (alpha)",
    lossless: "Lossless (requires high bandwidth)",
    start: "Start",
  },
  "zh-CN": {
    heading: "选择目标",
    size: "尺寸",
    windowSize: "此窗口的尺寸",
    sound: "声音",
    camera: "摄像头（实验性）",
    microphone: "麦克风（实验性）",
    passthrough: "直通",
    alwaysPassed: "始终直通",
    graphics: "图形",
    highQuality: "高质量",
    fullScreen: "H.264 全屏（beta）",
    region: "H.264 区域（alpha）",
    picture: "画面",
    adaptive: "自适应",
    video: "视频",
    yuv444: "视频 4:4:4（alpha）",
    lossless: "无损（需要高带宽）",
    start: "开始",
  },
  "zh-TW": {
    heading: "選擇目標",
    size: "大小",
    windowSize: "這個視窗的大小",
    sound: "聲音",
    camera: "攝影機（實驗性）",
    microphone: "麥克風（實驗性）",
    passthrough: "直通",
    alwaysPassed: "一律直通",
    graphics: "圖形",
    highQuality: "高品質",
    fullScreen: "H.264 全螢幕（beta）",
    region: "H.264 區域（alpha）",
    picture: "畫面",
    adaptive: "自適應",
    video: "視訊",
    yuv444: "視訊 4:4:4（alpha）",
    lossless: "無損（需要高頻寬）",
    start: "開始",
  },
} satisfies Record<Locale, Record<string, string>>;

type Words = (typeof WORDS)[Locale];

const PICKERS = {
  // The zDesk guide's `workstation` target, with egfx and resize on, as they are by default.
  rdp: (w: Words): PickerScreen => ({
    brand: "zDesk",
    target: "workstation",
    meta: "RDP · 192.0.2.10:3389",
    rows: [
      { stated: w.size, label: w.windowSize },
      {
        checkbox: {
          label: w.sound,
          checked: true,
          under: [{ label: "Opus" }, { label: "FLAC", checked: true }],
        },
      },
      { checkbox: { label: w.camera } },
      { checkbox: { label: w.microphone } },
      { stated: w.passthrough, label: w.alwaysPassed },
      {
        heading: w.graphics,
        radios: [
          { label: w.highQuality, checked: true },
          { label: w.fullScreen },
          { label: w.region },
        ],
      },
    ],
  }),
  // The wlshare guide's `wayland` target.
  wlshare: (w: Words): PickerScreen => ({
    brand: "zDesk",
    target: "wayland",
    meta: "VNC · wlshare · 192.0.2.12:5900",
    rows: [
      { stated: w.size, label: w.windowSize },
      {
        checkbox: {
          label: w.sound,
          checked: true,
          under: [{ label: "Opus", checked: true }, { label: "FLAC" }],
        },
      },
      { checkbox: { label: w.camera } },
      { checkbox: { label: w.microphone } },
      {
        heading: w.picture,
        radios: [
          {
            label: w.adaptive,
            checked: true,
            under: [{ label: w.video, checked: true }, { label: w.yuv444 }],
          },
          { label: w.lossless },
        ],
      },
    ],
  }),
};

// The (i) beside every option, which holds its note in the app and nothing here.
const info = (
  <span className="pm-info" aria-hidden="true">
    i
  </span>
);

function PickerChoice({
  choice,
  role,
}: {
  choice: Choice;
  role: "radio" | "checkbox";
}) {
  return (
    <>
      <div className="pm-row">
        <span
          className="pm-option"
          role={role}
          aria-checked={choice.checked ?? false}
          // A radio takes no aria-readonly: its radiogroup carries it.
          aria-readonly={role === "checkbox" ? "true" : undefined}
        >
          <span className={`pm-mark pm-${role}`} aria-hidden="true" />
          {choice.label}
        </span>
        {info}
      </div>
      {choice.checked && choice.under && (
        <div
          className="pm-under"
          role="radiogroup"
          aria-label={choice.label}
          aria-readonly="true"
        >
          {choice.under.map((c) => (
            <PickerChoice key={c.label} choice={c} role="radio" />
          ))}
        </div>
      )}
    </>
  );
}

function Picker({ screen, words }: { screen: PickerScreen; words: Words }) {
  return (
    <div className="mockup picker-mock">
      <div className="pm-panel">
        <p className="pm-brand">{screen.brand}</p>
        <p className="pm-title">{words.heading}</p>
        <div className="pm-target">
          <span className="pm-chevron" aria-hidden="true">
            ∨
          </span>
          <span>
            <strong>{screen.target}</strong>
            <span className="pm-meta">{screen.meta}</span>
          </span>
        </div>
        <div className="pm-options">
          {screen.rows.map((row, i) =>
            "stated" in row ? (
              <div key={i} className="pm-group">
                <span className="pm-heading">{row.stated}</span>
                <div className="pm-row">
                  {row.label}
                  {info}
                </div>
              </div>
            ) : "heading" in row ? (
              <div
                key={i}
                className="pm-group"
                role="radiogroup"
                aria-label={row.heading}
                aria-readonly="true"
              >
                <span className="pm-heading" aria-hidden="true">
                  {row.heading}
                </span>
                {row.radios.map((c) => (
                  <PickerChoice key={c.label} choice={c} role="radio" />
                ))}
              </div>
            ) : (
              <PickerChoice key={i} choice={row.checkbox} role="checkbox" />
            ),
          )}
          <span className="pm-start">{words.start}</span>
        </div>
      </div>
    </div>
  );
}

// A TigerVNC dialog on the desktop it opened over: its title bar, the question mark it asks with, and
// its buttons, the default one marked by the Return key's arrow.
function VncDialog({
  title,
  banner,
  children,
  buttons,
}: {
  title: string;
  banner?: string;
  children: ReactNode;
  buttons: string[];
}) {
  return (
    <div className="mockup vnc-mock">
      <div className="vd-window">
        <div className="vd-titlebar">
          <span className="vd-app" aria-hidden="true" />
          <strong>{title}</strong>
          <span className="vd-controls" aria-hidden="true">
            ⌃ _ ✕
          </span>
        </div>
        {banner && (
          <p className="vd-banner">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z" />
            </svg>
            {banner}
          </p>
        )}
        <div className="vd-body">
          <span className="vd-icon" aria-hidden="true">
            ?
          </span>
          <div className="vd-content">{children}</div>
        </div>
        <div className="vd-buttons">
          {buttons.map((b, i) => (
            <span
              key={b}
              className={i === buttons.length - 1 ? "vd-default" : undefined}
            >
              {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// The session's menu and its Clipboard panel in each locale, the frontend's own words for them: a
// session on a Windows host with sound, in a browser tab that offers immersive full screen. The
// remote's copy is a line of PowerShell; the fetched card's CRC32, length and time are that line's,
// copied at 10:24:31 on 18 December 2026, the time in the locale's own short format.
const SESSION_WORDS = {
  en: {
    fullscreen: "Full screen",
    immersive: "Immersive full screen",
    clipboard: "Clipboard",
    audio: "Audio",
    mute: "Mute",
    info: "Info",
    keyboard: "Soft keyboard",
    endSession: "End session",
    logout: "Log out",
    viewOnlyMenu: "View only while the menu is open",
    viewOnlyClipboard: "View only while the clipboard is open",
    fetched: ["CRC32 8b930e8b", "LEN 47B", "AT 12/18/26, 10:24:31 AM"],
    reveal: "Click anywhere to reveal",
    text: "Clipboard text",
    send: "Send",
    copy: "Copy",
    copied: "Clipboard copied",
    sent: "Clipboard sent to remote",
    count: "17 / 524288 bytes",
  },
  "zh-CN": {
    fullscreen: "全屏",
    immersive: "沉浸式全屏",
    clipboard: "剪贴板",
    audio: "音频",
    mute: "静音",
    info: "信息",
    keyboard: "软键盘",
    endSession: "结束会话",
    logout: "退出登录",
    viewOnlyMenu: "菜单打开期间仅供查看",
    viewOnlyClipboard: "剪贴板打开期间仅供查看",
    fetched: ["CRC32 8b930e8b", "长度 47B", "时间 2026/12/18 10:24:31"],
    reveal: "点击任意处显示",
    text: "剪贴板文本",
    send: "发送",
    copy: "复制",
    copied: "剪贴板已复制",
    sent: "剪贴板已发送到远程",
    count: "17 / 524288 字节",
  },
  "zh-TW": {
    fullscreen: "全螢幕",
    immersive: "沉浸式全螢幕",
    clipboard: "剪貼簿",
    audio: "音訊",
    mute: "靜音",
    info: "資訊",
    keyboard: "螢幕鍵盤",
    endSession: "結束工作階段",
    logout: "登出",
    viewOnlyMenu: "選單開啟時僅供檢視",
    viewOnlyClipboard: "剪貼簿開啟時僅供檢視",
    fetched: ["CRC32 8b930e8b", "長度 47B", "時間 2026/12/18 上午10:24:31"],
    reveal: "按一下任意處即可顯示",
    text: "剪貼簿文字",
    send: "傳送",
    copy: "複製",
    copied: "剪貼簿已複製",
    sent: "剪貼簿已傳送到遠端",
    count: "17 / 524288 位元組",
  },
} satisfies Record<Locale, Record<string, string | string[]>>;

type SessionWords = (typeof SESSION_WORDS)[Locale];

// A button of the app's, ringed where the guide points at it.
function AppButton({
  children,
  pointed,
  disabled,
  className = "zm-btn",
}: {
  children: ReactNode;
  pointed?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const classes = [className, pointed && "zm-pointed", disabled && "zm-off"];
  return <span className={classes.filter(Boolean).join(" ")}>{children}</span>;
}

// The session's menu open over the desktop: the ☰ button turned to ✕ in the lower-right corner it
// starts in, its drawer right-aligned to it and opened above it, as a button that low has it, and
// the cover that keeps the desktop view only while the drawer is up. Clipboard is the button the
// guide points at.
function SessionMenu({ words }: { words: SessionWords }) {
  const section = (label: string, button: ReactNode) => (
    <div className="zm-section">
      <span className="zm-label">{label}</span>
      {button}
    </div>
  );
  return (
    <div className="mockup session-mock zm-menu">
      <div className="zm-toolbar">
        {section(words.fullscreen, <AppButton>{words.immersive}</AppButton>)}
        {section(
          words.clipboard,
          <AppButton pointed>{words.clipboard}</AppButton>,
        )}
        {section(words.audio, <AppButton>{words.mute}</AppButton>)}
        <div className="zm-actions">
          <AppButton>{words.info}</AppButton>
          <AppButton>{words.keyboard}</AppButton>
          <AppButton>{words.endSession}</AppButton>
          <AppButton className="zm-btn zm-danger">{words.logout}</AppButton>
        </div>
      </div>
      <span className="zm-fab" aria-hidden="true">
        ✕
      </span>
      <span className="zm-cover">{words.viewOnlyMenu}</span>
    </div>
  );
}

// The Clipboard panel over the desktop it keeps view only. Fetched, it shows the remote's clipboard
// as the card it opens with, which says what is there without the text itself, and has just copied
// it to this browser's clipboard. Sending, it holds text pasted into its box and has just sent it.
function ClipboardPanel({
  words,
  state,
}: {
  words: SessionWords;
  state: "fetched" | "send";
}) {
  const fetched = state === "fetched";
  return (
    <div className="mockup session-mock zm-clipboard">
      <span className="zm-cover">{words.viewOnlyClipboard}</span>
      <div className="zm-panel">
        <div className="zm-panel-head">
          <span className="zm-label">{words.clipboard}</span>
          <span className="zm-close" aria-hidden="true">
            ✕
          </span>
        </div>
        {fetched ? (
          <div className="zm-card">
            {words.fetched.map((line) => (
              <span key={line} className="zm-meta">
                {line}
              </span>
            ))}
            <span className="zm-label">{words.reveal}</span>
          </div>
        ) : (
          <div
            className="zm-text"
            role="textbox"
            aria-label={words.text}
            aria-readonly="true"
          >
            ssh me@192.0.2.10
          </div>
        )}
        <div className="zm-buttons">
          <AppButton pointed={!fetched} disabled={fetched}>
            {words.send}
          </AppButton>
          <AppButton pointed={fetched}>{words.copy}</AppButton>
        </div>
        <div className="zm-status">
          {!fetched && <span>{words.count}</span>}
          <span className="zm-notice">
            {fetched ? words.copied : words.sent}
          </span>
        </div>
      </div>
    </div>
  );
}

// The Throughput view on a session's Info card, over the session it keeps view only, in each
// locale's words, the frontend's own: its default range, the last 60 seconds, drawn second by
// second. Rates are the app's, in bits per second and its own units in every locale.
const THROUGHPUT_WORDS = {
  en: {
    title: "Throughput",
    hint: "The rate between this browser and the gateway, per target and WebSocket, in bits per second, sampled by the gateway once a second.",
    allTargets: "All targets",
    allSockets: "All sockets",
    sockets: ["Session", "Audio", "Camera", "Microphone"],
    range: "Last 60 seconds",
    ranges: ["Last 30 minutes", "Everything kept", "Custom…", "Between…"],
    pause: "Pause",
    back: "Back to info",
    toBrowser: "To browser",
    fromBrowser: "From browser",
    tileSub: (mean: string, peak: string, range: string) =>
      `avg ${mean}, peak ${peak}, ${range}`,
    scale: (top: string) => `scale: 0 – ${top}`,
    chartLabel: (name: string, range: string, mean: string, peak: string) =>
      `${name}, ${range}, average ${mean}, peak ${peak}`,
    ago: "1 min ago",
    now: "now",
  },
  "zh-CN": {
    title: "吞吐量",
    hint: "此浏览器与网关之间的速率，按目标和 WebSocket 区分，单位为比特每秒，由网关每秒采样一次。",
    allTargets: "所有目标",
    allSockets: "所有套接字",
    sockets: ["会话", "音频", "摄像头", "麦克风"],
    range: "最近 60 秒",
    ranges: ["最近 30 分钟", "全部保留的记录", "自定义…", "时间段…"],
    pause: "暂停",
    back: "返回信息",
    toBrowser: "发往浏览器",
    fromBrowser: "来自浏览器",
    tileSub: (mean: string, peak: string, range: string) =>
      `平均 ${mean}，峰值 ${peak}，${range}`,
    scale: (top: string) => `刻度：0 – ${top}`,
    chartLabel: (name: string, range: string, mean: string, peak: string) =>
      `${name}，${range}，平均 ${mean}，峰值 ${peak}`,
    ago: "1 分钟前",
    now: "现在",
  },
  "zh-TW": {
    title: "傳輸量",
    hint: "這個瀏覽器與閘道之間的速率，依目標和 WebSocket 區分，單位為每秒位元數，由閘道每秒取樣一次。",
    allTargets: "所有目標",
    allSockets: "所有通訊端",
    sockets: ["工作階段", "音訊", "攝影機", "麥克風"],
    range: "過去 60 秒",
    ranges: ["過去 30 分鐘", "所有保留的紀錄", "自訂…", "時段…"],
    pause: "暫停",
    back: "回到資訊",
    toBrowser: "傳往瀏覽器",
    fromBrowser: "來自瀏覽器",
    tileSub: (mean: string, peak: string, range: string) =>
      `平均 ${mean}，尖峰 ${peak}，${range}`,
    scale: (top: string) => `刻度：0 – ${top}`,
    chartLabel: (name: string, range: string, mean: string, peak: string) =>
      `${name}，${range}，平均 ${mean}，尖峰 ${peak}`,
    ago: "1 分鐘前",
    now: "現在",
  },
} satisfies Record<Locale, Record<string, unknown>>;

type ThroughputWords = (typeof THROUGHPUT_WORDS)[Locale];

// The target the session is on, the one the target select lists besides every target.
const TARGET = "workstation";

// A minute of a session scrolled through four times, one rate a second, oldest first: what went to
// the browser in Mbps, and what came back from it, its input, in kbps.
const TO_BROWSER_MBPS = [
  2.1, 1.8, 2.4, 3.0, 2.2, 1.9, 6.5, 14.2, 22.8, 31.5, 27.4, 18.9, 9.6, 4.1,
  2.8, 2.3, 2.0, 1.7, 1.9, 2.6, 3.4, 12.7, 25.3, 36.8, 41.2, 33.9, 21.5, 11.8,
  5.2, 3.1, 2.4, 2.2, 1.9, 2.0, 2.5, 2.1, 1.8, 4.6, 9.8, 16.4, 19.7, 15.2, 8.3,
  3.9, 2.7, 2.2, 2.0, 1.8, 1.6, 1.9, 2.3, 7.4, 18.6, 28.1, 34.6, 29.8, 24.2,
  17.5, 12.3, 9.1,
];
const FROM_BROWSER_KBPS = [
  48, 52, 45, 61, 50, 47, 180, 260, 310, 342, 295, 240, 150, 72, 55, 50, 46, 44,
  49, 58, 66, 210, 330, 388, 402, 365, 280, 190, 90, 60, 52, 49, 45, 47, 55, 51,
  46, 120, 205, 262, 288, 240, 160, 75, 58, 51, 48, 44, 41, 46, 53, 170, 290,
  350, 376, 340, 300, 245, 190, 150,
];

// A rate as the app writes one (formatRate in the frontend's throughput.ts), from bits per second.
function formatRate(bits: number): string {
  const units = ["bps", "kbps", "Mbps", "Gbps", "Tbps"];
  let value = bits;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  if (unit === 0) {
    return `${Math.round(value)} ${units[unit]}`;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

// The rate at the top of a graph (the frontend's rateScale): a round step above what is drawn.
function rateScale(bits: number): number {
  const room = Math.max(1000, bits * 1.1);
  const power = 10 ** Math.floor(Math.log10(room));
  return (
    ([1, 2, 2.5, 5, 10].find((step) => step * power >= room) ?? 10) * power
  );
}

// The plot's room above and below its lines, in pixels (the frontend's throughputChart.ts).
const PAD_TOP = 6;
const PAD_BOTTOM = 4;

// A range's name as the tiles read it on, after "avg …, peak …, ".
const lowerFirst = (label: string) => label[0].toLowerCase() + label.slice(1);

interface Series {
  points: number[];
  mean: number;
  peak: number;
  top: number;
}

function series(points: number[]): Series {
  const mean = points.reduce((sum, p) => sum + p, 0) / points.length;
  const peak = Math.max(...points);
  return { points, mean, peak, top: rateScale(Math.max(peak, mean)) };
}

// One direction's rate now, large, and the range's average and busiest second under it.
function RateTile({
  name,
  direction,
  rate,
  words,
}: {
  name: string;
  direction: "sent" | "received";
  rate: Series;
  words: ThroughputWords;
}) {
  const [value, unit] = formatRate(rate.points[rate.points.length - 1]).split(
    " ",
  );
  return (
    <div className="tp-tile">
      <span className="tp-tile-label">
        <span className={`tp-swatch tp-${direction}`} aria-hidden="true" />
        {name}
      </span>
      <span className="tp-tile-value">
        {value}
        <small>{unit}</small>
      </span>
      <span className="tp-tile-sub">
        {words.tileSub(
          formatRate(rate.mean),
          formatRate(rate.peak),
          lowerFirst(words.range),
        )}
      </span>
    </div>
  );
}

// One direction's graph: four grid lines with their rate at the right, the area under the line,
// the dashed line at the range's average, and a dot on the newest second. The plot stretches to
// the width it is given and keeps its height, so its lines are drawn in a box 1000 wide and as
// tall as the plot, and what must keep its shape, the dash and the dot, is laid over it.
function RateChart({
  name,
  direction,
  rate,
  height,
  words,
}: {
  name: string;
  direction: "sent" | "received";
  rate: Series;
  height: number;
  words: ThroughputWords;
}) {
  const { points, mean, peak, top } = rate;
  const y = (value: number) =>
    PAD_TOP + (height - PAD_TOP - PAD_BOTTOM) * (1 - value / top);
  const x = (i: number) => (i / (points.length - 1)) * 1000;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p)}`).join("");
  const grid = [0, 1, 2, 3, 4].map((g) => (top * g) / 4);
  return (
    <>
      <div className="tp-chart-head">
        <strong>{name}</strong>
        <span>{words.scale(formatRate(top))}</span>
      </div>
      <div
        className={`tp-chart tp-${direction}`}
        style={{ height }}
        role="img"
        aria-label={words.chartLabel(
          name,
          lowerFirst(words.range),
          formatRate(mean),
          formatRate(peak),
        )}
      >
        <div className="tp-plot">
          <svg viewBox={`0 0 1000 ${height}`} preserveAspectRatio="none">
            {grid.map((value) => (
              <line
                key={value}
                className="tp-grid"
                x1="0"
                x2="1000"
                y1={y(value)}
                y2={y(value)}
              />
            ))}
            <path className="tp-area" d={`${line}L1000 ${y(0)}L0 ${y(0)}Z`} />
            <path className="tp-line" d={line} />
          </svg>
          <span className="tp-mean" style={{ top: y(mean) }} />
          <span
            className="tp-dot"
            style={{ top: y(points[points.length - 1]) }}
          />
        </div>
        <div className="tp-scale">
          {grid.slice(1).map((value) => (
            <span key={value} style={{ top: y(value) }}>
              {formatRate(value)}
            </span>
          ))}
        </div>
      </div>
      <div className="tp-axis">
        <span>{words.ago}</span>
        <span>{words.now}</span>
      </div>
    </>
  );
}

function ThroughputView({ words }: { words: ThroughputWords }) {
  const sent = series(TO_BROWSER_MBPS.map((mbps) => mbps * 1e6));
  const received = series(FROM_BROWSER_KBPS.map((kbps) => kbps * 1e3));
  // A closed select, as wide as its widest option, as a browser draws one.
  const select = (label: string, options: string[]) => (
    <span className="tp-select">
      <span className="tp-select-text">
        <span>{label}</span>
        {options.map((option) => (
          <span key={option} aria-hidden="true">
            {option}
          </span>
        ))}
      </span>
      <span className="tp-chevron" aria-hidden="true" />
    </span>
  );
  return (
    <div className="mockup session-mock tp-mock">
      <div className="tp-card">
        <p className="tp-title">{words.title}</p>
        <p className="tp-hint">{words.hint}</p>
        <div className="tp-controls">
          {select(words.allTargets, [TARGET])}
          {select(words.allSockets, words.sockets)}
          {select(words.range, words.ranges)}
          <span className="tp-button">{words.pause}</span>
        </div>
        <div className="tp-meter">
          <div className="tp-tiles">
            <RateTile
              name={words.toBrowser}
              direction="sent"
              rate={sent}
              words={words}
            />
            <RateTile
              name={words.fromBrowser}
              direction="received"
              rate={received}
              words={words}
            />
          </div>
          <RateChart
            name={words.toBrowser}
            direction="sent"
            rate={sent}
            height={180}
            words={words}
          />
          <RateChart
            name={words.fromBrowser}
            direction="received"
            rate={received}
            height={100}
            words={words}
          />
        </div>
        <span className="tp-button tp-back">{words.back}</span>
      </div>
    </div>
  );
}

const SCREENS = {
  throughput: (locale: Locale) => (
    <ThroughputView words={THROUGHPUT_WORDS[locale]} />
  ),
  "session-menu": (locale: Locale) => (
    <SessionMenu words={SESSION_WORDS[locale]} />
  ),
  "clipboard-fetched": (locale: Locale) => (
    <ClipboardPanel words={SESSION_WORDS[locale]} state="fetched" />
  ),
  "clipboard-send": (locale: Locale) => (
    <ClipboardPanel words={SESSION_WORDS[locale]} state="send" />
  ),
  "rdp-picker": (locale: Locale) => (
    <Picker screen={PICKERS.rdp(WORDS[locale])} words={WORDS[locale]} />
  ),
  "wlshare-picker": (locale: Locale) => (
    <Picker screen={PICKERS.wlshare(WORDS[locale])} words={WORDS[locale]} />
  ),
  "tigervnc-fingerprint": () => (
    <VncDialog title="Server key fingerprint" buttons={["No", "Yes"]}>
      <p>The server has provided the following identifying information:</p>
      <p>Fingerprint: 50-1f-15-d4-42-69-8f-70</p>
      <p>
        Please verify that the information is correct and press "Yes". Otherwise
        press "No"
      </p>
    </VncDialog>
  ),
  "tigervnc-login": () => (
    <VncDialog
      title="VNC authentication"
      banner="This connection is secure"
      buttons={["Cancel", "OK"]}
    >
      <span className="vd-label">Username:</span>
      <span className="vd-field">me</span>
      <span className="vd-label">Password:</span>
      <span className="vd-field">
        <span aria-hidden="true">•••••••••••••</span>
        <span className="mockup-hidden">13 characters, hidden</span>
      </span>
      <span
        className="vd-check"
        role="checkbox"
        aria-checked="false"
        aria-readonly="true"
      >
        <span className="vd-box" aria-hidden="true" />
        Keep password for reconnect
      </span>
    </VncDialog>
  ),
} satisfies Record<string, (locale: Locale) => ReactNode>;

export type MockupName = keyof typeof SCREENS;

export function Mockup({
  name,
  locale,
  caption,
}: {
  name: MockupName;
  locale: Locale;
  caption: ReactNode;
}) {
  return (
    <figure className="still">
      {SCREENS[name](locale)}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// Two screens side by side, each with its caption; one above the other on a narrow screen.
export function MockupPair({
  locale,
  items,
}: {
  locale: Locale;
  items: [
    { name: MockupName; caption: ReactNode },
    { name: MockupName; caption: ReactNode },
  ];
}) {
  return (
    <div className="still-pair">
      {items.map((item) => (
        <Mockup
          key={item.name}
          name={item.name}
          locale={locale}
          caption={item.caption}
        />
      ))}
    </div>
  );
}
