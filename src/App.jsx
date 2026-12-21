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
  hashtags: ["#HALoveStory", "#H&ALoveStory"],

  familiesIntro: "Together with the families of",
  brideFamilies: ["AJIKOBI", "SALAWE DAWODU"],
  groomFamilies: ["SOROGO"],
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

/* Your two photos live in /public/photos. They are referenced by URL, so no imports are needed.
   The "Focus" values choose which part of the photo stays in view when it is cropped:
   "center 20%" = keep the upper part (faces), "center center" = middle, "center 80%" = lower part. */
const photo = (file) => `${import.meta.env.BASE_URL}photos/${file}`;
const PHOTOS = {
  hero: photo("Hero.jpeg"), //        hero page
  heroFocus: "center 25%",
  couple: photo("Gal.jpeg"), //       arched portrait beside the welcome message
  coupleFocus: "center 30%",
  closing: photo("Hero.jpeg"), //     round portrait at the very end (a tighter crop of the hero photo)
  closingFocus: "center 22%",
  dressBackdrop: photo("Gal.jpeg"), // soft blurred texture behind the dress code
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

/* A leafy botanical sprig drawn as fine line art. Mirror it with CSS for the other side. */
const bez = (t) => {
  const u = 1 - t;
  const P = [[60, 216], [52, 160], [70, 100], [58, 14]];
  return [
    u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
    u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1],
  ];
};
const SPRIG_LEAVES = Array.from({ length: 8 }, (_, i) => {
  const t = 0.1 + i * 0.115;
  const [x, y] = bez(t);
  return { x, y, side: i % 2 ? 1 : -1, s: 1.05 - i * 0.07 };
});

function Sprig({ className = "" }) {
  return (
    <svg className={`sprig ${className}`} viewBox="0 0 120 220" aria-hidden="true">
      <path d="M60 216C52 160 70 100 58 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {SPRIG_LEAVES.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) scale(${l.side * l.s} ${l.s}) rotate(-38)`}>
          <path d="M0 0C10 -13 30 -13 40 0C30 13 10 13 0 0Z" fill="currentColor" fillOpacity=".24" stroke="currentColor" strokeWidth=".9" />
          <path d="M2 0H34" stroke="currentColor" strokeWidth=".6" strokeOpacity=".7" />
        </g>
      ))}
      <path d="M58 14C50 8 52 0 58 -2C64 0 66 8 58 14Z" transform="translate(0 4)" fill="currentColor" fillOpacity=".3" stroke="currentColor" strokeWidth=".9" />
      <circle cx="40" cy="38" r="2.4" fill="currentColor" />
      <circle cx="78" cy="62" r="2" fill="currentColor" />
    </svg>
  );
}

/* Tiny twinkling four-point stars scattered around the hero text */
const SPARKS = [
  { l: "7%", t: "4%", s: 12, d: 0 },
  { l: "90%", t: "10%", s: 9, d: 1.1 },
  { l: "16%", t: "38%", s: 8, d: 2 },
  { l: "86%", t: "44%", s: 12, d: .6 },
  { l: "5%", t: "70%", s: 9, d: 1.6 },
  { l: "93%", t: "76%", s: 8, d: 2.4 },
  { l: "50%", t: "-2%", s: 8, d: 1.4 },
];
function Sparkles() {
  return (
    <>
      {SPARKS.map((p, i) => (
        <svg
          key={i}
          className="spark"
          viewBox="0 0 20 20"
          aria-hidden="true"
          style={{ left: p.l, top: p.t, width: p.s, height: p.s, "--d": `${p.d}s` }}
        >
          <path d="M10 0C10 6 14 10 20 10C14 10 10 14 10 20C10 14 6 10 0 10C6 10 10 6 10 0Z" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <i />
      <span className="deco tiny"><Flower kind="flower" /></span>
      <i />
    </div>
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

/* Full-width coloured band with a centred, animated container inside */
function Section({ id, tone = "white", className = "", bgPhoto, children }) {
  const [ref, seen] = useInView();
  return (
    <section id={id} className={`band ${tone} ${bgPhoto ? "has-photo" : ""}`}>
      {bgPhoto && <div className="band-photo" style={{ backgroundImage: `url(${bgPhoto})` }} aria-hidden="true" />}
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

function Hero() {
  return (
    <header className="hero">
      <div className="hero-photo">
        {PHOTOS.hero ? (
          <img
            className="hero-img"
            src={PHOTOS.hero}
            alt={COUPLE_ALT}
            style={{ "--focus": PHOTOS.heroFocus }}
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <div className="hero-ph" />
        )}
        {/* soft white blur that melts the photo into the page */}
        <div className="hero-fog" />
      </div>

      <div className="hero-top">
        <span className="ring">{INVITE.monogram}</span>
      </div>

      <div className="hero-copy">
        <Sparkles />
        <p className="hero-kicker">
          <i className="rule" />
          The wedding of
          <i className="rule" />
        </p>

        <div className="names-wrap">
          <Sprig className="left" />
          <Sprig className="right" />
          <h1>
            {INVITE.bride}
            <span className="amp">&amp;</span>
            {INVITE.groom}
          </h1>
        </div>

        <Divider />
        <p className="hero-date">{INVITE.dateRange}</p>
        <p className="hero-tags">{INVITE.hashtags.join("  ")}</p>
        <Countdown />
      </div>
    </header>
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
      <Hero />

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

      {/* COUPLE PHOTO + WELCOME */}
      <Section id="couple" tone="white" className="couple">
        <div className="arch-wrap">
          <div className="arch">
            <Photo src={PHOTOS.couple} alt={COUPLE_ALT} focus={PHOTOS.coupleFocus} />
          </div>
          <Sprig className="arch-l" />
          <Sprig className="arch-r" />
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
      <Section id="dress" tone="coffee" className="dress" bgPhoto={PHOTOS.dressBackdrop}>
        <span className="deco light"><Flower kind="flower" /></span>
        <h2 className="title">Dress code</h2>
        <p className="lede">{INVITE.dressCode}</p>
      </Section>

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
                <div className="contact-actions">
                  <a className="btn" href={`tel:${c.phone.replace(/\s+/g, "")}`}>Call</a>
                  <a className="btn ghost" href={waLink(c)} target="_blank" rel="noreferrer">WhatsApp</a>
                </div>
              </li>
            ))}
          </ul>
        </Frame>
      </Section>

      {/* CLOSING */}
      <footer className="closing">
        <Photo src={PHOTOS.closing} alt={COUPLE_ALT} focus={PHOTOS.closingFocus} label={INVITE.monogram} className="round big" />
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

  /* Always start at the very top (the hero), never wherever the browser remembers.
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
      {/* The invitation is mounted underneath so the hero is revealed as the envelope fades */}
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
