import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

/* =====================================================================
   1. CONTENT: everything on the page lives here
   ===================================================================== */
const INVITE = {
  bride: "Hawawu",
  groom: "Abdul Razak",
  brideFull: "HAWAWU BELLO",
  groomFull: "ABDUL RAZAK ADAMU",
  monogram: "H&A",
  hashtags: ["", "#H&ALoveStory27"],

  familiesIntro: "Together with the families of",
  brideFamilies: ["AJIKOBI", "SALAWE DAWODU"],
  groomFamilies: ["SOROGHO"],
  inviteLine: "cordially invite you to celebrate the union of their children,",

  dateRange: "22, 23 & 24 January 2027",
  countdownTo: "2027-01-22T00:00:00", // counts down to the first celebration (Friday)

  events: [
    {
      id: "salele",
      title: "Sàlẹ̀lẹ̀",
      local: "",
      day: "Friday",
      date: "22 January 2027",
      venue: "Grandmother's residence",
      area: "Abavana, Newtown",
      map: "31 Ayikushi St",
      times: [],
      cal: [{ name: "Sàlẹ̀lẹ̀", start: "2027-01-22T00:00:00", allDay: true }],
    },
    {
      id: "engagement",
      title: "Yoruba Traditional Engagement",
      local: "Igbeyawo",
      day: "Saturday",
      date: "23 January 2027",
      venue: "Grandmother's residence",
      area: "Abavana, Newtown",
      map: "31 Ayikushi St",
      times: [
        { label: "Reception", at: "2:00 pm" },
      ],
      cal: [{ name: "Yoruba Traditional Engagement (Igbeyawo)", start: "2027-01-23T00:00:00", allDay: true }],
    },
    {
      id: "nikkah",
      title: "Nikkah and Reception",
      local: "",
      day: "Sunday",
      date: "24 January 2027",
      venue: "Kotobabi Wembley",
      area: "Newtown",
      times: [
        { label: "Nikkah", at: "10:30 am" },
        { label: "Reception", at: "2:30 pm" },
      ],
      // `hours` is only the length shown in the calendar file. Change it if you like.
      cal: [
        { name: "Nikkah", start: "2027-01-24T10:30:00", hours: 2 },
        { name: "Reception", start: "2027-01-24T14:30:00", hours: 5 },
      ],
    },
  ],

  // The love story: "teaser" shows on the page, the rest opens only when a guest taps the button
  story: {
    title: "Our love story",
    teaser: "From classmates to friends, from friendship to forever.",
    paragraphs: [
      "Some of the most beautiful things in life begin in the most unexpected ways.",
      "Our story began at Makaranta, an Islamic school we both attended in pursuit of Arabic and Islamic knowledge. What started as simply being classmates gradually blossomed into an unexpected friendship.",
      "A simple request for class notes before a trip to Nigeria became the beginning of a connection neither of us knew would lead us here.",
      "There were little moments that seemed ordinary at the time but would later mean so much. From a jalabiya bought as a thank-you gift to the kindness and care shown through simple acts, our friendship became something we both treasured.",
      "Ours was not an instant love story. There was patience, time and a journey of getting to know one another. We had our own experiences, doubts and moments when neither of us imagined we would end up together. But through kindness, understanding and a friendship that stood the test of time, something deeper began to grow.",
      "What began in that classroom became a love we now cherish, and today, with grateful hearts, the blessings of our families and the grace of Allah, we look forward to a lifetime of love, companionship and building a beautiful future together.",
    ],
  },

  closingLine: "We look forward to sharing this joyful moment with you",

  dressCode:
    "Kindly grace the occasion in your respective traditional fabric or all-white attire, complemented by the provided gele.",

  rsvpBy: "[RSVP date]", // replace with the real date, e.g. "10 January 2027"
  contacts: [
    { side: "Groom's Family", name: "Abdul Lateef", phone: "055 448 8870" },
    { side: "Bride's Family", name: "Nusiratu Bello", phone: "024 393 1087" },
  ],

  music: "", // e.g. "/music/our-song.mp3" (file goes in /public/music). Leave empty for none.
};

/* Your two photos live in /public/photos and are referenced by URL (no imports needed).
   "Focus" chooses which part stays in view when a photo is cropped:
   "center 20%" = keep the upper part (faces), "center center" = middle, "center 80%" = lower part. */
const photo = (file) => `${import.meta.env.BASE_URL}photos/${file}`;
const PHOTOS = {
  background: photo("Hero.jpeg"), // fixed, full-page background behind everything
  backgroundFocus: "center 2%",
  couple: photo("Gal.jpeg"), //      shaped photo beside the welcome message
  coupleFocus: "center 30%",
};
/* ===================================================================== */

const COUPLE_ALT = `${INVITE.bride} and ${INVITE.groom}`;
const mapsLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const waNumber = (phone) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? "233" + d.slice(1) : d; // Ghana numbers: 055… becomes 23355…
};
const waLink = (c) =>
  `https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(
    `Hello ${c.name}, I'm replying to the invitation to the wedding of ${INVITE.bride} & ${INVITE.groom}.\nName: \nNumber of people coming: `
  )}`;

/* ---------- hooks ---------- */
function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

/* ---------- calendar download (.ics) ---------- */
const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const fmtLocal = (d) => `${fmtDate(d)}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

function downloadIcs(ev) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN"];
  ev.cal.forEach((c, i) => {
    const start = new Date(c.start);
    lines.push("BEGIN:VEVENT", `UID:${ev.id}-${i}@hawawu-abdulrazak`, `DTSTAMP:${stamp}`);
    if (c.allDay) {
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      lines.push(`DTSTART;VALUE=DATE:${fmtDate(start)}`, `DTEND;VALUE=DATE:${fmtDate(end)}`);
    } else {
      const end = new Date(start.getTime() + c.hours * 3600 * 1000);
      lines.push(`DTSTART:${fmtLocal(start)}`, `DTEND:${fmtLocal(end)}`);
    }
    lines.push(
      `SUMMARY:${c.name} - ${INVITE.bride} & ${INVITE.groom}`,
      `LOCATION:${ev.venue}\\, ${ev.area}`,
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ev.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- small building blocks ---------- */

/* Fades its content in as it scrolls into view */
function Reveal({ as: Tag = "section", id, className = "", children }) {
  const [ref, seen] = useInView();
  return (
    <Tag id={id} ref={ref} className={`reveal ${className} ${seen ? "is-seen" : ""}`}>
      {children}
    </Tag>
  );
}

function Photo({ src, alt, label = "Your photo here", className = "", focus }) {
  return src ? (
    <img
      className={`photo ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      style={focus ? { objectPosition: focus } : undefined}
    />
  ) : (
    <div className={`photo ph ${className}`} role="img" aria-label={alt}>
      <span>{label}</span>
    </div>
  );
}

function Countdown() {
  const c = useCountdown(INVITE.countdownTo);
  return (
    <div className="countdown" role="timer" aria-label="Time until the celebrations begin">
      {Object.entries(c).map(([unit, value]) => (
        <div key={unit}>
          <strong>{String(value).padStart(2, "0")}</strong>
          <span>{unit}</span>
        </div>
      ))}
    </div>
  );
}

function EventBlock({ ev }) {
  return (
    <Reveal as="article" className="card">
      <p className="ev-day">{ev.day}</p>
      <p className="ev-num">{ev.date.split(" ")[0]}</p>
      <p className="ev-date">{ev.date.split(" ").slice(1).join(" ")}</p>
      <h3>
        {ev.title}
        {ev.local ? <span className="local"> ({ev.local})</span> : null}
      </h3>
            {ev.times.length > 0 && (
        <ul className="times">
          {ev.times.map((t) => (
            <li key={t.label + t.at}>
              {t.label && <span>{t.label} at </span>}
              <strong>{t.at}</strong>
            </li>
          ))}
        </ul>
      )}
      <p className="venue">
        {ev.venue}
        <br />
        {ev.area}
      </p>
      <div className="actions">
        <a className="btn" href={mapsLink(ev.map || `${ev.venue}, ${ev.area}`)} target="_blank" rel="noreferrer">
          Directions
        </a>
        <button className="btn ghost" onClick={() => downloadIcs(ev)}>
          Add to calendar
        </button>
      </div>
    </Reveal>
  );
}

/* Framed photo + teaser; the full story opens in a reading window */
function LoveStory() {
  const dialog = useRef(null);
  const { title, teaser, paragraphs } = INVITE.story;

  const open = () => {
    dialog.current.showModal();
    dialog.current.querySelector(".story-body").scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
  };
  const close = () => dialog.current.close();

  return (
    <>
      <Reveal id="welcome" className="panel welcome">
        <figure className="frame">
          <Photo src={PHOTOS.couple} alt={COUPLE_ALT} focus={PHOTOS.coupleFocus} />
        </figure>
        <div className="teaser">
          <h2 className="heading"><span className="foil">{title}</span></h2>
          <p className="lede">{teaser}</p>
          <button className="btn" onClick={open} aria-haspopup="dialog">Read our story</button>
        </div>
      </Reveal>

      <dialog
        ref={dialog}
        className="story"
        aria-labelledby="story-title"
        onClose={() => (document.documentElement.style.overflow = "")}
        onClick={(e) => e.target === dialog.current && close()} // tap outside to close
      >
        <div className="story-card">
          <button className="story-close" onClick={close} aria-label="Close the story">&times;</button>
          <div className="story-body">
            <h2 id="story-title" className="heading"><span className="foil">{title}</span></h2>
            <p className="eyebrow">{INVITE.bride} &amp; {INVITE.groom}</p>
            <i className="gem" />
            {paragraphs.map((p) => (
              <p key={p} className="story-text">{p}</p>
            ))}
            <i className="gem" />
            <p className="story-end">{teaser}</p>
            <button className="btn ghost" onClick={close}>Back to the invitation</button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Invitation({ stage }) {
  const pageRef = useRef(null);
  const locked = stage !== "revealed";

  // Keep the page unreachable by keyboard / screen reader while the envelope is showing
  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    if (locked) el.setAttribute("inert", "");
    else el.removeAttribute("inert");
  }, [locked]);

  return (
    <main ref={pageRef} className={`page is-${stage}`} aria-hidden={locked}>
      {/* the couple's photo: one sleek, fixed background for the whole page */}
      <div className="bg" aria-hidden="true">
        {PHOTOS.background && (
          <img src={PHOTOS.background} alt="" style={{ "--focus": PHOTOS.backgroundFocus }} decoding="async" />
        )}
      </div>

      <div className="flow">
        {/* FIRST SCREEN */}
        <header className="hero">
          <div className="hero-copy">
          <span className="l-mono-top">{INVITE.monogram}</span>
            <h1 className="names">
              <span className="foil">{INVITE.bride}</span>
              <span className="amp">&amp;</span>
              <span className="foil">{INVITE.groom}</span>
            </h1>
            <p className="hero-date">{INVITE.dateRange}</p>
            <Countdown />
          </div>
        </header>

        {/* THE INVITATION */}
        <Reveal id="invitation" className="panel">
          <p className="eyebrow">{INVITE.familiesIntro}</p>
          <div className="fams">
            <p className="fam">{INVITE.brideFamilies.join(" / ")}</p>
            <p className="and">and</p>
            <p className="fam">{INVITE.groomFamilies.join(" / ")}</p>
          </div>
          <p className="invite-line">{INVITE.inviteLine}</p>
          <h2 className="full-names">
            <span>{INVITE.brideFull}</span>
            <span className="amp">&amp;</span>
            <span>{INVITE.groomFull}</span>
          </h2>
          <p className="tags">{INVITE.hashtags.join("  ")}</p>
        </Reveal>

        {/* THE CELEBRATIONS */}
        <div id="celebrations" className="section">
          <h2 className="heading"><span className="foil">The celebrations</span></h2>
          <div className="events">
            {INVITE.events.map((ev) => (
              <EventBlock key={ev.id} ev={ev} />
            ))}
          </div>
        </div>

        {/* LOVE STORY */}
        <LoveStory />

        {/* DRESS CODE */}
        <Reveal id="dress" className="panel">
          <h2 className="heading"><span className="foil">Dress code</span></h2>
          <p className="lede">{INVITE.dressCode}</p>
        </Reveal>

        {/* RSVP */}
        <Reveal id="rsvp" className="panel">
          <h2 className="heading"><span className="foil">RSVP</span></h2>
          <p className="lede">Kindly confirm your attendance by {INVITE.rsvpBy}.</p>
          <ul className="contacts">
            {INVITE.contacts.map((c) => (
              <li key={c.side} className="contact">
                <span className="side">{c.side}</span>
                <strong>{c.name}</strong>
                <a className="phone" href={`tel:${c.phone.replace(/\s+/g, "")}`}>{c.phone}</a>
                <div className="contact-actions">
                  <a className="btn" href={`tel:${c.phone.replace(/\s+/g, "")}`}>Call</a>
                  <a className="btn ghost" href={waLink(c)} target="_blank" rel="noreferrer">WhatsApp</a>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* CLOSING */}
        <footer className="panel closing">
          <i className="gem" />
          <p className="closing-line">{INVITE.closingLine}</p>
          <i className="gem" />
          <p className="tags">{INVITE.hashtags}</p>
        </footer>
      </div>
    </main>
  );
}

/* Fine diamond lattice for the envelope liner (plain pattern, no flowers or leaves) */
const leafPattern = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'><path d='M13 3l8 10-8 10-8-10z' fill='none' stroke='#A8713A' stroke-width='.9' stroke-opacity='.5'/><circle cx='13' cy='13' r='1.1' fill='#A8713A' fill-opacity='.45'/></svg>`
)}")`;

const REVEAL_AFTER_MS = 4200; // matches the envelope animation length in App.css

export default function App() {
  // stage: closed -> opening -> revealed
  const [stage, setStage] = useState("closed");
  const timers = useRef([]);
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);

  const reduced = useMemo(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    []
  );

  const startMusic = () => {
    if (!INVITE.music) return;
    audio.current = audio.current || new Audio(INVITE.music);
    audio.current.loop = true;
    audio.current.volume = 0.5;
    audio.current.play().then(() => setPlaying(true)).catch(() => {});
  };
  const toggleMusic = () => {
    if (!audio.current) return startMusic();
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      audio.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const open = () => {
    if (stage !== "closed") return;
    startMusic(); // must happen inside the tap so browsers allow audio
    if (reduced) return setStage("revealed");
    setStage("opening");
    timers.current.push(setTimeout(() => setStage("revealed"), REVEAL_AFTER_MS));
  };
  const skip = () => setStage("revealed");

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach(clearTimeout);
      audio.current?.pause();
    };
  }, []);

  /* Always start at the very top, never wherever the browser remembers.
     - stop the browser restoring the old scroll position after a refresh
     - drop any #hash from the address so it can't jump to a section */
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  // pin to the top while the envelope is showing, and again the moment it opens
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const lock = stage === "revealed" ? "" : "hidden";
    document.documentElement.style.overflow = lock;
    document.body.style.overflow = lock;
  }, [stage]);

  return (
    <>
      {/* mounted underneath so the photo background is revealed as the letter fills the screen */}
      <Invitation stage={stage} />

      {stage === "revealed" && (
        <nav className="dock" aria-label="Sections">
          <a href="#invitation">Invitation</a>
          <a href="#celebrations">Celebrations</a>
          <a href="#dress">Dress code</a>
          <a href="#rsvp">RSVP</a>
          {INVITE.music && (
            <button onClick={toggleMusic} aria-pressed={playing} aria-label={playing ? "Pause music" : "Play music"}>
              {playing ? "Music on" : "Music off"}
            </button>
          )}
        </nav>
      )}

      {stage !== "revealed" && (
        <div className={`intro ${stage}`} style={{ "--leaf": leafPattern }}>
          <button className="skip" onClick={skip}>Skip</button>

          <button
            className="envelope"
            onClick={open}
            aria-label={`Open the invitation from ${INVITE.bride} and ${INVITE.groom}`}
          >
            <span className="env-shadow" />
            <span className="env-back" />

            {/* the letter inside */}
            <span className="env-letter">
              <span className="l-mono">{INVITE.monogram}</span>
              <span className="l-line">You are invited to the wedding of</span>
              <span className="l-names">{INVITE.bride} &amp; {INVITE.groom}</span>
            
            </span>

            <span className="env-front" />

            {/* flap: outside face + inside (lined) face */}
            <span className="env-flap">
              <span className="flap-out" />
              <span className="flap-in" />
            </span>

            {/* wax seal in two halves, so it can crack open */}
            <span className="seal" aria-hidden="true">
              <span className="seal-half l"><b>{INVITE.monogram}</b></span>
              <span className="seal-half r"><b>{INVITE.monogram}</b></span>
            </span>
          </button>

          <p className="hint">Tap the seal to open</p>
        </div>
      )}
    </>
  );
}