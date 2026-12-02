import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
} from "lucide-react";
import { api, fh } from "./api";
import type { Config } from "./api";
import { Brand, ErrorNotice, LanguageSwitcher, Mascot } from "./ui";
import { useLocale } from "./i18n";
import { landingCopy } from "./locales/landing";
import { experienceCopy } from "./locales/experience";
import "./landing-v2.css";
import "./landing-experience.css";

const Hourglass = lazy(() => import("./Hourglass"));

const ease = [0.22, 1, 0.36, 1] as const;

function HourJourney() {
  const { locale } = useLocale();
  const copy = experienceCopy[locale];
  const track = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 28,
    restDelta: 0.0001,
  });
  useMotionValueEvent(progress, "change", (value) =>
    setStage(Math.min(3, Math.floor(Math.max(0, value) * 4))),
  );
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div className="lp-story-intro">
        <h2>
          {copy.title[0]}
          <br />
          <span>{copy.title[1]}</span>
        </h2>
        <p>{copy.intro}</p>
      </div>
      <section
        id="how"
        className="lp-hour-story"
        ref={track}
        data-reduced={!!reduced}
      >
        <div className="lp-hour-pinned">
          <div className="lp-hour-object">
            <div className="lp-hour-halo" aria-hidden="true" />
            {ready && (
              <Suspense
                fallback={
                  <div className="hourglass-loading" aria-hidden="true">
                    <Clock3 />
                  </div>
                }
              >
                <Hourglass progress={progress} reduced={!!reduced} />
              </Suspense>
            )}
            <div className="lp-hour-caption" aria-hidden="true">
              <span>FH</span>
              <span>{copy.chapters[stage].verb}</span>
            </div>
            <span className="lp-hour-scroll">
              <ArrowDown size={16} />
              {copy.scroll}
            </span>
          </div>
          <div className="lp-story-content">
            <ol className="lp-story-stops" aria-label={landingCopy[locale].how}>
              {copy.chapters.map((chapter, index) => (
                <li
                  key={index}
                  data-active={stage === index}
                  data-passed={stage > index}
                >
                  <a
                    href={`#hour-${index}`}
                    aria-current={stage === index ? "step" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      const node = track.current;
                      if (!node || reduced) {
                        document
                          .getElementById(`hour-${index}`)
                          ?.scrollIntoView();
                        return;
                      }
                      const top =
                        node.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top:
                          top +
                          (node.offsetHeight - window.innerHeight) *
                            (index / 4 + 0.035),
                        behavior: "smooth",
                      });
                    }}
                  >
                    <span>{index + 1}</span>
                    <span>{chapter.verb}</span>
                  </a>
                </li>
              ))}
            </ol>
            <div className="lp-story-panels">
              {copy.chapters.map((chapter, index) => (
                <motion.article
                  id={`hour-${index}`}
                  key={index}
                  className="lp-story-panel"
                  data-active={stage === index}
                  aria-hidden={!reduced && stage !== index}
                  initial={false}
                  animate={
                    reduced
                      ? {}
                      : {
                          opacity: stage === index ? 1 : 0,
                          y: stage === index ? 0 : stage > index ? -25 : 35,
                          filter: stage === index ? "blur(0px)" : "blur(4px)",
                        }
                  }
                  transition={{ duration: 0.55, ease }}
                >
                  <h3>{chapter.title}</h3>
                  <p>{chapter.body}</p>
                  <span className="lp-story-note">
                    <Check size={17} />
                    {chapter.note}
                  </span>
                </motion.article>
              ))}
            </div>
            <div className="lp-story-guide">
              <Mascot
                pose={
                  stage === 3 ? "celebrate" : stage === 2 ? "read" : "guide"
                }
              />
              <div className="lp-story-line" aria-hidden="true">
                <motion.span style={{ scaleX: reduced ? 1 : progress }} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function FrequentlyAsked({ config }: { config: Config | null }) {
  const { locale } = useLocale();
  const copy = experienceCopy[locale];
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);
  const questions = [
    ...copy.questions,
    ...(config?.categories.length
      ? [{ question: copy.categoryQuestion, answer: copy.categoryAnswer }]
      : []),
  ];
  return (
    <section className="lp-faq" id="faq">
      <div className="lp-faq-heading">
        <h2>{copy.faqTitle}</h2>
        <p>{copy.faqIntro}</p>
        <Mascot pose="read" />
      </div>
      <div className="lp-faq-list">
        {questions.map((item, index) => (
          <article className="lp-faq-item" key={index}>
            <h3>
              <button
                type="button"
                aria-expanded={open === index}
                aria-controls={`faq-answer-${index}`}
                id={`faq-question-${index}`}
                onClick={() => setOpen(open === index ? null : index)}
              >
                {item.question}
                <ChevronDown size={20} />
              </button>
            </h3>
            <motion.div
              id={`faq-answer-${index}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
              className="lp-faq-answer"
              inert={open !== index}
              initial={false}
              animate={{
                height: open === index ? "auto" : 0,
                opacity: open === index ? 1 : 0,
              }}
              transition={{ duration: reduced ? 0 : 0.34, ease }}
            >
              <div>
                <p>{item.answer}</p>
                {index === copy.questions.length && (
                  <ul>
                    {config?.categories.map((category) => (
                      <li key={category.id}>{category.label}</li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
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
  const experience = experienceCopy[locale];
  const hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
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
          <a href="#faq">{experience.faqNav}</a>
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
              initial={reduced ? false : { y: 18, opacity: 0.3 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.1, ease }}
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
              {experience.bridgeTitle[0]}
              <br />
              <span>{experience.bridgeTitle[1]}</span>
            </h2>
            <p>{experience.bridgeBody}</p>
            <button
              type="button"
              className="button primary lp-cta"
              onClick={start}
            >
              {experience.bridgeAction}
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
        <FrequentlyAsked config={config} />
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
