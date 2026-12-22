import {
  useEffect,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import Shell from "./Shell";
import {
  content,
  demos,
  locales,
  pagePath,
  remotes,
  type Demo as Recording,
  type Locale,
} from "./content";

const poster = (demo: Recording) =>
  `/videos/${demo.video.replace(/\.mp4$/, ".jpg")}`;
const portrait = (demo: Recording) => demo.height > demo.width;

function Length({ seconds }: { seconds: number }) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return (
    <time
      dateTime={`PT${m}M${s}S`}
    >{`${m}:${String(s).padStart(2, "0")}`}</time>
  );
}

function Sound({ label }: { label: string }) {
  return (
    <span className="sound">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
      </svg>
      {label}
    </span>
  );
}

// Consecutive phone recordings share a row on a wide screen; every other demo has a row of its own.
function rows(list: Recording[]) {
  const out: Recording[][] = [];
  for (const demo of list) {
    const last = out[out.length - 1];
    if (last && portrait(demo) && last.length === 1 && portrait(last[0]))
      last.push(demo);
    else out.push([demo]);
  }
  return out;
}

const player = (id: string) =>
  document.querySelector<HTMLVideoElement>(`#${CSS.escape(id)} video`);

// A poster's link goes to its demo and starts it too. A click for a new tab or window is left alone,
// and a browser that refuses to play leaves the demo there with its controls.
function onPoster(e: MouseEvent, demo: Recording) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const video = player(demo.id);
  if (!video) return;
  video.play().catch(() => {});
  // The jump to the demo comes after this click and drops the focus. Once it is done, the video takes
  // the focus, so Space pauses it, and comes wholly into view where its title pushes it off a phone.
  setTimeout(() => {
    video.focus({ preventScroll: true });
    video.scrollIntoView({ block: "nearest" });
  });
}

// One recording with its title, length and caption, and its sound described in a caption track.
// `heading` is its title's level: its own section on the demo page, under another elsewhere.
// `after` goes under the recording.
export function DemoVideo({
  demo,
  locale,
  heading = "h2",
  after,
}: {
  demo: Recording;
  locale: Locale;
  heading?: "h2" | "h3";
  after?: ReactNode;
}) {
  const c = content[locale];
  const text = c.demos[demo.id];
  const language = locales.find((l) => l.id === locale)!.label;
  const Title = heading;
  return (
    <section className="demo" id={demo.id}>
      <Title>{text.title}</Title>
      <p className="demo-meta">
        <Length seconds={demo.seconds} />
        {demo.captions && <Sound label={c.demoSound} />}
      </p>
      <p>{text.caption}</p>
      <video
        controls
        preload="none"
        playsInline
        poster={poster(demo)}
        width={demo.width}
        height={demo.height}
        style={{ "--ratio": demo.width / demo.height } as CSSProperties}
        src={`/videos/${demo.video}`}
      >
        {demo.captions && (
          <track
            kind="captions"
            src={`/videos/${demo.video.replace(/\.mp4$/, `.${locale}.vtt`)}`}
            srcLang={locale}
            label={language}
            default
          />
        )}
      </video>
      {after}
    </section>
  );
}

// The demos by the desktop they reach; a remote without one has no group.
const groups = remotes
  .map((remote) => ({
    remote,
    list: demos.filter((demo) => demo.remote === remote),
  }))
  .filter(({ list }) => list.length > 0);

export default function Demo({ locale }: { locale: Locale }) {
  const c = content[locale];
  // One demo plays at a time: starting one pauses whichever was playing.
  useEffect(() => {
    const onPlay = (e: Event) => {
      for (const video of document.querySelectorAll<HTMLVideoElement>(
        ".demo video",
      )) {
        if (video !== e.target && !video.paused) video.pause();
      }
    };
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, []);
  return (
    <Shell locale={locale} page="demo">
      <section className="page-head">
        <div className="page-head-inner">
          <h1>{c.demoTitle}</h1>
          <p className="tagline">{c.demoIntro}</p>
        </div>
      </section>
      <div className="page-body wide">
        <div className="demo-gallery" id="all-demos">
          {groups.map(({ remote, list }) => (
            <section key={remote}>
              <h2>{c.demoRemotes[remote]}</h2>
              <ul className="demo-index">
                {list.map((demo) => (
                  <li key={demo.id}>
                    <a href={`#${demo.id}`} onClick={(e) => onPoster(e, demo)}>
                      <span className="thumb">
                        <img
                          src={poster(demo)}
                          alt=""
                          width={demo.width}
                          height={demo.height}
                          loading="lazy"
                          decoding="async"
                        />
                        <svg
                          className="play"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                        <Length seconds={demo.seconds} />
                      </span>
                      <span className="card-title">
                        {c.demos[demo.id].title}
                      </span>
                      {demo.captions && <Sound label={c.demoSound} />}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        {groups
          .flatMap(({ list }) => rows(list))
          .map((row) => (
            <div
              className={row.length > 1 ? "demo-row pair" : "demo-row"}
              key={row[0].id}
            >
              {row.map((demo) => (
                <DemoVideo
                  demo={demo}
                  locale={locale}
                  key={demo.id}
                  after={
                    <a
                      className="demo-back"
                      href="#all-demos"
                      onClick={() => player(demo.id)?.pause()}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 19V5M5 12l7-7 7 7" />
                      </svg>
                      {c.demoBack}
                    </a>
                  }
                />
              ))}
            </div>
          ))}
        <section className="demo-next">
          <p>{c.demoNext.text}</p>
          <ul className="links">
            <li>
              <a
                className="primary"
                href={`${pagePath(locale, "home")}#quick-start`}
              >
                {c.getStarted}
              </a>
            </li>
            <li>
              <a className="external" href={c.demoNext.compatibility.href}>
                {c.demoNext.compatibility.label}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 3h6v6M10 14L21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </Shell>
  );
}
