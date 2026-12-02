import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Plus,
} from "lucide-react";
import { api, fh } from "./api";
import type { Config } from "./api";
import { Brand, ErrorNotice, LanguageSwitcher, Mascot } from "./ui";
import { useLocale } from "./i18n";
import { landingCopy } from "./locales/landing";
import "./landing-v2.css";

const ease = [0.22, 1, 0.36, 1] as const;

function HourJourney() {
  const { locale } = useLocale();
  const copy = landingCopy[locale];
  const track = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start 25%", "end 80%"],
  });
  const rotation = useTransform(scrollYProgress, [0, 1], [-18, 340]);
  const coinX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    ["-45%", "45%", "-45%"],
  );
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(2, Math.floor(value * 3));
    setStage((previous) => (previous === next ? previous : next));
  });
  return (
    <section id="how" className="lp-journey" ref={track}>
      <div className="lp-journey-sticky">
        <h2>
          {copy.storyTitle[0]}
          <br />
          <span>{copy.storyTitle[1]}</span>
        </h2>
        <p>{copy.storyIntro}</p>
        <div className="lp-hour-stage" aria-hidden="true">
          <svg className="lp-orbit-path" viewBox="0 0 400 260">
            <ellipse cx="200" cy="130" rx="180" ry="85" />
          </svg>
          <motion.div
            className="lp-hour-token"
            style={reduced ? undefined : { rotate: rotation, x: coinX }}
          >
            <Clock3 />
            <strong>FH</strong>
          </motion.div>
          <Mascot
            pose={stage === 0 ? "guide" : stage === 1 ? "celebrate" : "wave"}
            className="lp-journey-mascot"
          />
          <AnimatePresence mode="wait">
            <motion.span
              key={stage}
              className="lp-stage-word"
              initial={reduced ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
            >
              {copy.steps[stage].verb}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="lp-journey-progress" aria-hidden="true">
          <motion.span style={{ scaleX: reduced ? 1 : scrollYProgress }} />
        </div>
      </div>
      <div className="lp-journey-chapters">
        {copy.steps.map((step, index) => (
          <article
            className="lp-chapter"
            key={index}
            data-active={stage === index}
          >
            <span className="lp-step-index">
              {String(index + 1).padStart(2, "0")}
              <ArrowDown size={20} />
            </span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <span className="lp-chapter-note">
              <Check size={17} />
              {step.note}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

function TimeCalculator() {
  const { locale } = useLocale();
  const copy = landingCopy[locale];
  const [minutes, setMinutes] = useState(60);
  const [skill, setSkill] = useState(0);
  const [effort, setEffort] = useState(0);
  const [retry, setRetry] = useState(0);
  const [quote, setQuote] = useState<{
    price_fh: string;
    rate_fh: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(true);
  const reduced = useReducedMotion();
  useEffect(() => {
    const controller = new AbortController();
    setPending(true);
    setError("");
    const timer = window.setTimeout(() => {
      void api<{ price_fh: string; rate_fh: string }>("/quotes/preview", {
        method: "POST",
        body: JSON.stringify({ minutes, skill, mental: effort, physical: 0 }),
        signal: controller.signal,
      })
        .then((result) => {
          if (!controller.signal.aborted) {
            setQuote(result);
            setPending(false);
          }
        })
        .catch((reason) => {
          if (!controller.signal.aborted) {
            setError(reason instanceof Error ? reason.message : copy.retry);
            setPending(false);
          }
        });
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [minutes, skill, effort, retry, locale, copy.retry]);
  return (
    <section className="lp-calculator" id="time">
      <div className="lp-calculator-intro">
        <h2>
          {copy.quoteTitle[0]}
          <br />
          <span>{copy.quoteTitle[1]}</span>
        </h2>
        <p>{copy.quoteIntro}</p>
        <Mascot pose="think" className="lp-calculator-mascot" />
      </div>
      <div className="lp-calculator-tool">
        <label className="lp-duration">
          <span>{copy.minutes}</span>
          <strong>
            {minutes}
            <small>{copy.unit}</small>
          </strong>
          <input
            aria-label={copy.minutes}
            type="range"
            min="15"
            max="180"
            step="15"
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
          />
        </label>
        {[
          {
            label: copy.skill,
            choices: copy.levels,
            value: skill,
            set: setSkill,
          },
          {
            label: copy.effort,
            choices: copy.effortLevels,
            value: effort,
            set: setEffort,
          },
        ].map((group) => (
          <fieldset className="lp-levels" key={group.label}>
            <legend>{group.label}</legend>
            <div>
              {group.choices.map((label, index) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={group.value === index}
                  onClick={() => group.set(index)}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <div
          className="lp-calculation-result"
          aria-live="polite"
          aria-busy={pending}
        >
          <div>
            <span>{copy.result}</span>
            <strong>
              <motion.span
                key={quote?.price_fh}
                initial={reduced ? false : { y: 8, opacity: 0.5 }}
                animate={{ y: 0, opacity: 1 }}
              >
                {error ? "—" : quote ? fh(quote.price_fh) : "—"}
              </motion.span>
              <small>FH</small>
            </strong>
          </div>
          <div className="lp-rate">
            {pending ? (
              <span>{copy.pending}</span>
            ) : quote && !error ? (
              <>
                <Clock3 size={18} />
                <span>
                  {fh(quote.rate_fh)} {copy.rate}
                </span>
              </>
            ) : null}
          </div>
        </div>
        <ErrorNotice
          message={error}
          retry={() => setRetry((value) => value + 1)}
        />
        <p className="lp-quote-note">{copy.quoteNote}</p>
      </div>
    </section>
  );
}

export default function Landing({
  start,
  login,
  themeToggle,
  config,
}: {
  start: () => void;
  login: () => void;
  themeToggle: ReactNode;
  config: Config | null;
}) {
  const { locale } = useLocale();
  const copy = landingCopy[locale];
  const hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const artY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const arrowRotate = useTransform(scrollYProgress, [0, 1], [-22, 25]);
  return (
    <div className="lp" lang={locale}>
      <header className="lp-nav">
        <Brand
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reduced ? "instant" : "smooth",
            })
          }
        />
        <nav>
          <a href="#how">{copy.how}</a>
          <a href="#trust">{copy.trust}</a>
        </nav>
        <div className="lp-nav-actions">
          <LanguageSwitcher />
          {themeToggle}
          <button type="button" className="lp-login" onClick={login}>
            {copy.login}
            <ArrowUpRight size={17} />
          </button>
        </div>
      </header>
      <main>
        <section className="lp-hero" ref={hero}>
          <div className="lp-hero-heading">
            <h1>
              <span>{copy.hero[0]}</span>
              <span>
                {copy.hero[1]} <em>{copy.hero[2]}</em>
              </span>
            </h1>
            <motion.div
              className="lp-hero-arrow"
              style={reduced ? undefined : { rotate: arrowRotate }}
              aria-hidden="true"
            >
              <ArrowUpRight strokeWidth={1.4} />
            </motion.div>
          </div>
          <div className="lp-hero-lower">
            <div className="lp-hero-copy">
              <p>{copy.intro}</p>
              <button
                type="button"
                className="button primary lp-cta"
                onClick={start}
              >
                {copy.join}
                <ArrowUpRight size={21} />
              </button>
              <a className="lp-scroll-cue" href="#how">
                <span>
                  <ArrowDown size={19} />
                </span>
                {copy.scroll}
              </a>
            </div>
            <motion.div
              className="lp-hero-art"
              style={reduced ? undefined : { y: artY }}
            >
              <img
                src="/fwd-forward.webp"
                alt={copy.mascotAlt}
                width="1536"
                height="1024"
                fetchPriority="high"
              />
            </motion.div>
          </div>
        </section>
        {!!config?.categories.length && (
          <div className="lp-categories">
            {config.categories.map((category) => (
              <span key={category.id}>
                {category.label}
                <Plus size={16} aria-hidden="true" />
              </span>
            ))}
          </div>
        )}
        <HourJourney />
        <TimeCalculator />
        <section className="lp-plan">
          <div className="lp-plan-art">
            <motion.img
              src="/fwd-plan.webp"
              alt={copy.planAlt}
              width="1254"
              height="1254"
              loading="lazy"
              initial={false}
              whileInView={reduced ? {} : { rotate: [-6, 2, 0] }}
              transition={{ duration: 1, ease }}
              viewport={{ once: true, amount: 0.4 }}
            />
          </div>
          <div className="lp-plan-copy">
            <h2>
              {copy.planTitle[0]}
              <br />
              <span>{copy.planTitle[1]}</span>
            </h2>
            <p>{copy.planBody}</p>
            <button
              type="button"
              className="button primary lp-cta"
              onClick={start}
            >
              {copy.planAction}
              <ArrowUpRight size={20} />
            </button>
          </div>
        </section>
        <section className="lp-trust" id="trust">
          <div className="lp-trust-heading">
            <Mascot pose="guide" />
            <h2>{copy.trustTitle}</h2>
          </div>
          <div className="lp-rules">
            {copy.safeguards.map((rule, index) => (
              <details key={`${locale}-${index}`} open={index === 0}>
                <summary>
                  {rule.title}
                  <ChevronDown size={22} />
                </summary>
                <p>{rule.body}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="lp-closing">
          <div className="lp-closing-title">
            <h2>
              {copy.closing[0]}
              <br />
              <span>{copy.closing[1]}</span>
            </h2>
            <Mascot pose="celebrate" />
          </div>
          <div className="lp-closing-bottom">
            <p>{copy.closingBody}</p>
            <button type="button" className="lp-closing-button" onClick={start}>
              {copy.join}
              <ArrowRight size={25} />
            </button>
          </div>
        </section>
      </main>
      <footer className="lp-footer">
        <Brand
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reduced ? "instant" : "smooth",
            })
          }
        />
        <p>{copy.footer}</p>
        <span>{copy.adults}</span>
      </footer>
    </div>
  );
}
