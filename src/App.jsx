import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import Hero from "../public/photos/Hero.jpeg"
import Gallery from "../public/photos/Gal.jpeg"

/* =====================================================================
   1. CONTENT: everything on the page lives here
   ===================================================================== */
const INVITE = {
  bride: "Hawawu",
  groom: "Abdul Razak",
  brideFull: "HAWAWU BELLO",
  groomFull: "ABDUL RAZAK ADAMU",
  monogram: "H&A",
  hashtags: ["#HALoveStory", "#H&ALoveStory"],

  familiesIntro: "Together with the families of",
  brideFamilies: ["AJIKOBI", "SALAWE DAWODU"],
  groomFamilies: ["SOROGO"],
  inviteLine: "cordially invite you to celebrate the union of their children,",

  dateRange: "23 & 24 January 2027",
  countdownTo: "2027-01-23T00:00:00", // counts down to the first celebration

  events: [
    {
      id: "engagement",
      title: "Yoruba Traditional Engagement",
      local: "Igbeyawo",
      day: "Saturday",
      date: "23 January 2027",
      venue: "Grandmother's residence",
      area: "Abavana, Newtown",
      times: [],
      cal: [
        { name: "Yoruba Traditional Engagement (Igbeyawo)", start: "2027-01-23T00:00:00", allDay: true },
      ],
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

  welcome:
    "We would love for you to witness and share in a day that means so much to us. Come celebrate the beginning of our forever with us",

  dressCode:
    "Kindly grace the occasion in your respective traditional fabric or all-white attire, complemented by the provided gele.",

  rsvpBy: "[RSVP date]", // replace with the real date, e.g. "10 January 2027"
  contacts: [
    { side: "Groom's Family", name: "Abdul Lateef", phone: "055 448 8870" },
    { side: "Bride's Family", name: "Nusiratu Bello", phone: "024 393 1087" },
  ],

  music: "", // e.g. "/music/our-song.mp3" (file goes in /public/music). Leave empty for none.
};

// Couple photos only. Put images in /public/photos and list them here, e.g. "/photos/hero.jpg".
// Anything left empty shows a tidy placeholder.
const PHOTOS = {
  hero: [Hero],
  couple: ["", ""],
  gallery: ["", ""],
  closing: "",
};
/* ===================================================================== */

const COUPLE_ALT = `${INVITE.bride} and ${INVITE.groom}`;
const mapsLink = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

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
      { threshold: 0.12 }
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

function useScrollVar(ref) {
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        ref.current?.style.setProperty("--sy", Math.min(window.scrollY, 900));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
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

/* ---------- decorative pieces (inline SVG, no image files) ---------- */
function Corner({ pos }) {
  return (
    <svg className={`corner ${pos}`} viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M2 60V22Q2 2 22 2H60" />
        <path d="M10 60V26Q10 10 26 10H60" />
        <path d="M22 22c9 0 13-5 13-11" />
        <path d="M22 22c0 9 5 13 11 13" />
      </g>
      <circle cx="22" cy="22" r="2.6" fill="currentColor" />
    </svg>
  );
}

function Frame({ children, className = "" }) {
  return (
    <div className={`frame ${className}`}>
      {["tl", "tr", "bl", "br"].map((p) => (
        <Corner key={p} pos={p} />
      ))}
      {children}
    </div>
  );
}

function Drape() {
  return (
    <svg className="drape" viewBox="0 0 400 74" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="dg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9c7456" stopOpacity=".5" />
          <stop offset="1" stopColor="#9c7456" stopOpacity=".08" />
        </linearGradient>
      </defs>
      <path
        d="M0 0H400V22Q350 74 300 22Q250 74 200 22Q150 74 100 22Q50 74 0 22Z"
        fill="url(#dg)"
        stroke="#9c7456"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {[50, 150, 250, 350].map((x) => (
        <circle key={x} cx={x} cy="14" r="3" fill="#6b4530" />
      ))}
    </svg>
  );
}

function Chandelier() {
  return (
    <svg className="chandelier" viewBox="0 0 120 120" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <path d="M60 0v26" />
        <path d="M60 26c-30 0-46 14-46 34 0 8 6 12 14 12" />
        <path d="M60 26c30 0 46 14 46 34 0 8-6 12-14 12" />
        <path d="M28 72c10 18 22 22 32 22s22-4 32-22" />
        <path d="M60 94v14" />
      </g>
      <g fill="currentColor">
        <circle cx="60" cy="112" r="3.2" />
        {[24, 44, 60, 76, 96].map((x, i) => (
          <circle key={x} cx={x} cy={i === 2 ? 40 : 62 + (i % 2) * 6} r="2.4" />
        ))}
      </g>
    </svg>
  );
}

function Photo({ src, alt, label = "Your photo here", className = "" }) {
  return src ? (
    <img className={`photo ${className}`} src={src} alt={alt} loading="lazy" />
  ) : (
    <div className={`photo ph ${className}`} role="img" aria-label={alt}>
      <span>{label}</span>
    </div>
  );
}

/* Full-width coloured band with a centred, animated container inside */
function Section({ id, tone = "white", className = "", children }) {
  const [ref, seen] = useInView();
  return (
    <section id={id} className={`band ${tone}`}>
      <div ref={ref} className={`sec ${className} ${seen ? "is-seen" : ""}`}>
        {children}
      </div>
    </section>
  );
}

/* ---------- page parts ---------- */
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

function EventCard({ ev }) {
  return (
    <Frame className="event">
      <p className="eyebrow">{ev.day}</p>
      <h3>{ev.title}</h3>
      {ev.local && <p className="local">({ev.local})</p>}
      <p className="ev-date">{ev.date}</p>
      {ev.times.length > 0 && (
        <ul className="times">
          {ev.times.map((t) => (
            <li key={t.label}>
              <span>{t.label}</span> at <strong>{t.at}</strong>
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
        <a className="btn" href={mapsLink(`${ev.venue}, ${ev.area}`)} target="_blank" rel="noreferrer">
          Directions
        </a>
        <button className="btn ghost" onClick={() => downloadIcs(ev)}>
          Add to calendar
        </button>
      </div>
    </Frame>
  );
}

function Invitation({ stage }) {
  const pageRef = useRef(null);
  useScrollVar(pageRef);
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
      {/* HERO */}
      <header className="hero">
        <div className="hero-media">
          <Photo src={PHOTOS.hero} alt={COUPLE_ALT} label="Hero photo of the couple" />
        </div>
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="hero-kicker">The wedding of</p>
          <h1>
            {INVITE.bride}
            <span className="amp">&amp;</span>
            {INVITE.groom}
          </h1>
          <p className="hero-date">{INVITE.dateRange}</p>
          <p className="hero-tags">{INVITE.hashtags.join("  ")}</p>
          <Countdown />
        </div>
        <a className="scroll-cue" href="#invitation" aria-label="Scroll to the invitation">
          <span />
        </a>
      </header>

      {/* THE INVITATION */}
      <Section id="invitation" tone="cream">
        <Frame className="curtained">
          <Drape />
          <Chandelier />
          <p className="eyebrow top">{INVITE.familiesIntro}</p>
          <p className="fam">{INVITE.brideFamilies.join(" / ")}</p>
          <p className="and">and</p>
          <p className="fam">{INVITE.groomFamilies.join(" / ")}</p>
          <p className="lede">{INVITE.inviteLine}</p>
          <h2 className="couple-name">{INVITE.brideFull}</h2>
          <p className="couple-amp">&amp;</p>
          <h2 className="couple-name">{INVITE.groomFull}</h2>
        </Frame>
      </Section>

      {/* COUPLE PHOTOS + WELCOME */}
      <Section id="couple" tone="white" className="couple">
        <div className="collage">
          <Photo src={PHOTOS.couple[0]} alt={COUPLE_ALT} className="c1" />
          <Photo src={PHOTOS.couple[1]} alt={COUPLE_ALT} className="c2" />
        </div>
        <div className="couple-copy">
          <span className="deco"><Flower kind="flower" /></span>
          <p className="lede">{INVITE.welcome}</p>
          <p className="monogram">{INVITE.monogram}</p>
        </div>
      </Section>

      {/* THE CELEBRATIONS */}
      <Section id="celebrations" tone="cream">
        <h2 className="title">The celebrations</h2>
        <div className="events">
          {INVITE.events.map((ev) => (
            <EventCard key={ev.id} ev={ev} />
          ))}
        </div>
      </Section>

      {/* DRESS CODE */}
      <Section id="dress" tone="coffee" className="dress">
        <span className="deco light"><Flower kind="flower" /></span>
        <h2 className="title">Dress code</h2>
        <p className="lede">{INVITE.dressCode}</p>
      </Section>

      {/* GALLERY */}
      {/* <Section id="gallery" tone="white" className="wide">
        <h2 className="title">Moments</h2>
        <div className="gallery" tabIndex={0} aria-label="Photo gallery, scroll sideways">
          {PHOTOS.gallery.map((src, i) => (
            <Photo key={i} src={src} alt={COUPLE_ALT} label={`Photo ${i + 1}`} />
          ))}
        </div>
      </Section> */}

      {/* RSVP */}
      <Section id="rsvp" tone="cream">
        <Frame className="rsvp">
          <h2 className="title">RSVP</h2>
          <p className="lede">Kindly confirm your attendance by {INVITE.rsvpBy}.</p>
          <ul className="contacts">
            {INVITE.contacts.map((c) => (
              <li key={c.side} className="contact">
                <span className="eyebrow">{c.side}</span>
                <strong>{c.name}</strong>
                <a className="phone" href={`tel:${c.phone.replace(/\s+/g, "")}`}>{c.phone}</a>
                <a className="btn" href={`tel:${c.phone.replace(/\s+/g, "")}`}>Call</a>
              </li>
            ))}
          </ul>
        </Frame>
      </Section>

      {/* CLOSING */}
      <footer className="closing">
        <Photo src={PHOTOS.closing} alt={COUPLE_ALT} label={INVITE.monogram} className="round big" />
        <h2>{INVITE.bride} &amp; {INVITE.groom}</h2>
        <p>{INVITE.dateRange}</p>
        <p className="tags">{INVITE.hashtags.join("  ")}</p>
      </footer>
    </main>
  );
}

/* ---------- floral burst shown right after the envelope opens ---------- */
function Flower({ kind }) {
  return kind === "petal" ? (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 1C16 6 16 14 10 19 4 14 4 6 10 1z" fill="currentColor" stroke="rgba(90,58,40,.35)" strokeWidth=".6" />
    </svg>
  ) : (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <g fill="currentColor" stroke="rgba(90,58,40,.35)" strokeWidth=".6">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="20" cy="10" rx="6.5" ry="9" transform={`rotate(${a} 20 20)`} />
        ))}
      </g>
      <circle cx="20" cy="20" r="4.2" fill="#6b4530" />
      <circle cx="20" cy="20" r="1.6" fill="#3a2418" />
    </svg>
  );
}

// Fixed, pseudo-random values so the burst looks natural but never re-shuffles on re-render
const BLOOM = Array.from({ length: 34 }, (_, i) => {
  const r = (n) => {
    const x = Math.sin(i * 97.13 + n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const angle = r(1) * Math.PI * 2;
  const reach = 16 + r(2) * 34;
  return {
    kind: i % 3 === 0 ? "petal" : "flower",
    color: ["white", "cream", "tan"][Math.floor(r(3) * 3)],
    size: 14 + r(4) * 20,
    dx: Math.cos(angle) * reach,
    dy: Math.sin(angle) * reach * 0.9 - 6,
    drift: (r(8) - 0.5) * 16,
    rot: (r(7) - 0.5) * 420,
    delay: r(5) * 0.9,
    dur: 5.5 + r(6) * 2.5,
  };
});

function Bloom({ base }) {
  return (
    <div className="bloom" aria-hidden="true" style={{ "--base": `${base}s` }}>
      {BLOOM.map((b, i) => (
        <span
          key={i}
          className={`bl ${b.color}`}
          style={{
            width: b.size,
            height: b.size,
            "--dx": `${b.dx}vw`,
            "--dy": `${b.dy}vh`,
            "--drift": `${b.drift}vw`,
            "--rot": `${b.rot}deg`,
            "--d": `${b.delay}s`,
            "--t": `${b.dur}s`,
          }}
        >
          <Flower kind={b.kind} />
        </span>
      ))}
    </div>
  );
}

/* Leaf pattern for the envelope liner */
const leafPattern = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='46' height='46' viewBox='0 0 46 46'><g fill='none' stroke='%236B4530' stroke-width='1.2' stroke-linecap='round'><path d='M23 40V18'/><path d='M23 28c-7 0-9-6-9-9 6 0 9 4 9 9z' fill='%236B4530' fill-opacity='.28'/><path d='M23 22c6 0 8-5 8-8-6 0-8 3-8 8z' fill='%236B4530' fill-opacity='.28'/></g></svg>`
)}")`;

export default function App() {
  // stage: closed -> opening -> revealed
  const [stage, setStage] = useState("closed");
  const [bloom, setBloom] = useState(null); // null = off, otherwise start delay in seconds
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

  const triggerBloom = (base) => {
    if (reduced) return;
    setBloom(base);
    timers.current.push(setTimeout(() => setBloom(null), 10000));
  };

  const open = () => {
    if (stage !== "closed") return;
    startMusic(); // must happen inside the tap so browsers allow audio
    if (reduced) return setStage("revealed");
    setStage("opening");
    triggerBloom(0.9); // flowers burst as the flap lifts
    timers.current.push(setTimeout(() => setStage("revealed"), 3000));
  };
  const skip = () => {
    if (stage === "closed") triggerBloom(0.2);
    setStage("revealed");
  };

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach(clearTimeout);
      audio.current?.pause();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = stage === "revealed" ? "" : "hidden";
  }, [stage]);

  return (
    <>
      {/* The invitation is mounted underneath so the hero photo is revealed as the envelope fades */}
      <Invitation stage={stage} />

      {bloom !== null && <Bloom base={bloom} />}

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
            <span className="env-back" />
            <span className="env-letter">
              <span className="mono">{INVITE.monogram}</span>
              <span className="letter-line">You are invited</span>
              <span className="letter-names">{INVITE.bride} &amp; {INVITE.groom}</span>
            </span>
            <span className="env-front" />
            <span className="env-flap">
              <span className="flap-out" />
              <span className="flap-in" />
            </span>
            <span className="seal" aria-hidden="true">
              <span>{INVITE.monogram}</span>
            </span>
          </button>

          <p className="hint">Tap the seal to open</p>
        </div>
      )}
    </>
  );
}
