import type { ReactNode } from "react";

// Screens drawn in the page rather than captured: zDesk's target picker and TigerVNC's dialogs, in
// their own looks and their own English in every locale. Each is text, so a reader can select it and
// a screen reader reads it, its choices as read-only radio buttons and checkboxes; and a change to the
// screen is a change here, not a new capture. The labels are the zdesk frontend's, in
// frontend/src/targetChoices.ts.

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

const PICKERS = {
  // The zDesk guide's `workstation` target, with egfx and resize on, as they are by default.
  rdp: {
    brand: "zDesk",
    target: "workstation",
    meta: "RDP · 192.0.2.10:3389",
    rows: [
      { stated: "Size", label: "This window's size" },
      { checkbox: { label: "Sound", checked: true, under: [{ label: "Opus" }, { label: "FLAC", checked: true }] } },
      { checkbox: { label: "Camera (experimental)" } },
      { checkbox: { label: "Microphone (experimental)" } },
      { stated: "Passthrough", label: "Always passed through" },
      {
        heading: "Graphics",
        radios: [
          { label: "High quality", checked: true },
          { label: "H.264 full screen (beta)" },
          { label: "H.264 region (alpha)" },
        ],
      },
    ],
  },
  // The wlshare guide's `wayland` target.
  wlshare: {
    brand: "zDesk",
    target: "wayland",
    meta: "VNC · wlshare · 192.0.2.12:5900",
    rows: [
      { stated: "Size", label: "This window's size" },
      { checkbox: { label: "Sound", checked: true, under: [{ label: "Opus", checked: true }, { label: "FLAC" }] } },
      { checkbox: { label: "Camera (experimental)" } },
      { checkbox: { label: "Microphone (experimental)" } },
      {
        heading: "Picture",
        radios: [
          {
            label: "Adaptive",
            checked: true,
            under: [{ label: "Video", checked: true }, { label: "VP9 4:4:4 (alpha)" }, { label: "Tiles (alpha)" }],
          },
          { label: "Lossless (requires high bandwidth)" },
        ],
      },
    ],
  },
} satisfies Record<string, PickerScreen>;

// The (i) beside every option, which holds its note in the app and nothing here.
const info = (
  <span className="pm-info" aria-hidden="true">
    i
  </span>
);

function PickerChoice({ choice, role }: { choice: Choice; role: "radio" | "checkbox" }) {
  return (
    <>
      <div className="pm-row">
        <span className="pm-option" role={role} aria-checked={choice.checked ?? false} aria-readonly="true">
          <span className={`pm-mark pm-${role}`} aria-hidden="true" />
          {choice.label}
        </span>
        {info}
      </div>
      {choice.checked && choice.under && (
        <div className="pm-under" role="radiogroup" aria-label={choice.label} aria-readonly="true">
          {choice.under.map((c) => (
            <PickerChoice key={c.label} choice={c} role="radio" />
          ))}
        </div>
      )}
    </>
  );
}

function Picker({ screen }: { screen: PickerScreen }) {
  return (
    <div className="mockup picker-mock">
      <div className="pm-panel">
        <p className="pm-brand">{screen.brand}</p>
        <p className="pm-title">Pick a target</p>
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
              <div key={i} className="pm-group" role="radiogroup" aria-label={row.heading} aria-readonly="true">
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
          <span className="pm-start">Start</span>
        </div>
      </div>
    </div>
  );
}

// A TigerVNC dialog on the desktop it opened over: its title bar, the question mark it asks with, and
// its buttons, the default one marked by the Return key's arrow.
function VncDialog({ title, banner, children, buttons }: { title: string; banner?: string; children: ReactNode; buttons: string[] }) {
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
            <span key={b} className={i === buttons.length - 1 ? "vd-default" : undefined}>
              {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const SCREENS = {
  "rdp-picker": () => <Picker screen={PICKERS.rdp} />,
  "wlshare-picker": () => <Picker screen={PICKERS.wlshare} />,
  "tigervnc-fingerprint": () => (
    <VncDialog title="Server key fingerprint" buttons={["No", "Yes"]}>
      <p>The server has provided the following identifying information:</p>
      <p>Fingerprint: 50-1f-15-d4-42-69-8f-70</p>
      <p>Please verify that the information is correct and press "Yes". Otherwise press "No"</p>
    </VncDialog>
  ),
  "tigervnc-login": () => (
    <VncDialog title="VNC authentication" banner="This connection is secure" buttons={["Cancel", "OK"]}>
      <span className="vd-label">Username:</span>
      <span className="vd-field">me</span>
      <span className="vd-label">Password:</span>
      <span className="vd-field">
        <span aria-hidden="true">•••••••••••••</span>
        <span className="mockup-hidden">13 characters, hidden</span>
      </span>
      <span className="vd-check" role="checkbox" aria-checked="false" aria-readonly="true">
        <span className="vd-box" aria-hidden="true" />
        Keep password for reconnect
      </span>
    </VncDialog>
  ),
};

export type MockupName = keyof typeof SCREENS;

export function Mockup({ name, caption }: { name: MockupName; caption: ReactNode }) {
  return (
    <figure className="still">
      {SCREENS[name]()}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// Two screens side by side, each with its caption; one above the other on a narrow screen.
export function MockupPair({ items }: { items: [{ name: MockupName; caption: ReactNode }, { name: MockupName; caption: ReactNode }] }) {
  return (
    <div className="still-pair">
      {items.map((item) => (
        <Mockup key={item.name} name={item.name} caption={item.caption} />
      ))}
    </div>
  );
}
