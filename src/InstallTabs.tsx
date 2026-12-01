import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { SERVED_CONFIG, installs, type Platform } from "./content";

export default function InstallTabs({
  notes,
  serve,
  tui,
}: {
  notes: Record<Platform, ReactNode>;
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
}) {
  const [selected, setSelected] = useState<Platform>(installs[0].id);
  const tabs = useRef<Partial<Record<Platform, HTMLButtonElement | null>>>({});

  // Arrow keys, Home and End move between tabs, as the ARIA tabs pattern has it.
  const onKeyDown = (e: KeyboardEvent) => {
    const i = installs.findIndex((p) => p.id === selected);
    const next = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: installs.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const id = installs[(next + installs.length) % installs.length].id;
    setSelected(id);
    tabs.current[id]?.focus();
  };

  return (
    <div className="install">
      <div className="install-tabs" role="tablist" onKeyDown={onKeyDown}>
        {installs.map((p) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[p.id] = el;
            }}
            type="button"
            role="tab"
            id={`install-tab-${p.id}`}
            aria-controls={`install-${p.id}`}
            aria-selected={p.id === selected}
            tabIndex={p.id === selected ? 0 : -1}
            onClick={() => setSelected(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {installs.map((p) => (
        <div
          key={p.id}
          role="tabpanel"
          id={`install-${p.id}`}
          aria-labelledby={`install-tab-${p.id}`}
          hidden={p.id !== selected}
        >
          <pre>
            <code>{p.command}</code>
          </pre>
          <p className="install-note">{notes[p.id]}</p>
          {p.configure && (
            <>
              <h3 className="install-mode">{serve.heading}</h3>
              <p className="install-then">{serve.intro}</p>
              <pre>
                <code>{p.configure}</code>
              </pre>
              <p className="install-note">{serve.edit}</p>
              <pre>
                <code>zdesk password master create</code>
              </pre>
              <p className="install-note">{serve.master}</p>
              <pre>
                <code>{"zdesk password hash\nzdesk password encrypt"}</code>
              </pre>
              <p className="install-note">{serve.secrets}</p>
              <pre>
                <code>{SERVED_CONFIG}</code>
              </pre>
              <p className="install-note">{serve.example}</p>
              <pre>
                <code>zdesk serve</code>
              </pre>
              <p className="install-note">{serve.steps}</p>
            </>
          )}
          <h3 className="install-mode">{tui.heading}</h3>
          <p className="install-then">
            {p.configure ? tui.desktop : tui.intro}
          </p>
          <pre>
            <code>zdesk tui</code>
          </pre>
          <p className="install-note">{tui.steps}</p>
        </div>
      ))}
    </div>
  );
}
