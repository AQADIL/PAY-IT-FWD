import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Clock3,
  HandHeart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Brand, Mark } from "./ui";
import type { Config } from "./api";

export default function Landing({
  start,
  login,
  themeToggle,
  config,
}: {
  start: () => void;
  login: () => void;
  themeToggle: React.ReactNode;
  config: Config | null;
}) {
  const section = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const stepElements = useRef<(HTMLElement | null)[]>([]);
  const [artworkUnavailable, setArtworkUnavailable] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [path, setPath] = useState({ top: 25, left: 25, height: 0 });
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [-14, 18]);
  const y = useTransform(scrollYProgress, [0, 1], [40, -45]);
  const { scrollYProgress: storyProgress } = useScroll({
    target: stepsRef,
    offset: ["start 65%", "end 45%"],
  });
  const grainPosition = useTransform(
    storyProgress,
    (value) => `${value * 100}%`,
  );
  useMotionValueEvent(storyProgress, "change", (value) =>
    setActiveStep(Math.min(2, Math.round(value * 2))),
  );
  useLayoutEffect(() => {
    const container = stepsRef.current;
    if (!container) return;
    function measure() {
      const first = stepElements.current[0],
        last = stepElements.current[2];
      const icon = first?.querySelector<HTMLElement>(".step-track");
      if (first && last && icon)
        setPath({
          top: first.offsetTop + icon.offsetHeight / 2,
          left: icon.offsetWidth / 2,
          height: last.offsetTop - first.offsetTop,
        });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="landing">
      <header className="landing-nav">
        <Brand
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
        <nav>
          <a href="#how">Как это работает</a>
          <a href="#trust">Доверие</a>
        </nav>
        <div className="nav-actions">
          {themeToggle}
          <button className="button small outline" onClick={login}>
            Войти
            <ArrowUpRight size={16} />
          </button>
        </div>
      </header>
      <main>
        <section className="hero" ref={section}>
          <div className="hero-copy">
            <h1>
              Твоё время.
              <br />
              Чья-то <span>возможность.</span>
            </h1>
            <p>
              Помогай людям и зарабатывай Forward Hours. Меняй заработанные часы
              на помощь для себя.
            </p>
            <button className="button primary large-button" onClick={start}>
              Начать обмен
              <ArrowUpRight size={20} />
            </button>
            <a href="#how" className="hero-scroll">
              <span className="scroll-line" />
              <span>От помощи — к помощи</span>
              <ArrowDown size={16} />
            </a>
          </div>
          <motion.div className="hero-art" style={reduced ? {} : { y }}>
            <div className="photo-stage">
              <div className="mascot-orbit" />
              {artworkUnavailable ? (
                <div className="photo-fallback">
                  <Mark large />
                  <span>Время объединяет</span>
                </div>
              ) : (
                <img
                  className="community-photo"
                  src="/fwd-mascot.webp"
                  alt="Fwd передаёт частицу времени маленькому другу"
                  onError={() => setArtworkUnavailable(true)}
                />
              )}
            </div>
            <motion.div
              className="time-object"
              style={reduced ? {} : { rotate }}
            >
              <Clock3 size={22} />
              <span>+ время для тебя</span>
            </motion.div>
          </motion.div>
        </section>
        <div className="category-ribbon" aria-label="Направления помощи">
          {(config?.categories?.length
            ? config.categories.map((x) => x.label)
            : ["Обучение", "Творчество", "Цифровые навыки", "Языковая практика"]
          ).map((label) => (
            <span key={label}>
              {label}
              <span className="ribbon-star" aria-hidden="true">
                ✳
              </span>
            </span>
          ))}
        </div>
        <section id="how" className="story-section">
          <div className="story-title">
            <h2>
              Хорошее
              <br />
              возвращается.
              <br />
              <em>Через людей.</em>
            </h2>
            <p>
              Заработанные часы можно потратить на помощь любого участника
              сообщества.
            </p>
            <button className="text-button" onClick={start}>
              Начать обмен
              <ArrowUpRight size={18} />
            </button>
          </div>
          <div className="story-steps" ref={stepsRef}>
            {path.height > 0 && (
              <div className="story-progress" aria-hidden="true" style={path}>
                <motion.span
                  className="story-progress-fill"
                  style={{ scaleY: reduced ? 1 : storyProgress }}
                />
                {!reduced && (
                  <motion.i
                    className="story-grain"
                    style={{ top: grainPosition }}
                  />
                )}
              </div>
            )}
            {[
              {
                icon: HandHeart,
                title: "Поделись своим навыком",
                text: "Расскажи, чем можешь помочь. Согласуй задачу, время и стоимость в FH.",
                word: "Помочь",
              },
              {
                icon: Clock3,
                title: "Заработай Forward Hours",
                text: "После выполнения и подтверждения обеих сторон часы поступают в твой кошелёк.",
                word: "Получить",
              },
              {
                icon: Sparkles,
                title: "Найди помощь для себя",
                text: "Опиши свою цель. ИИ предложит подходящие услуги и путь к первому обмену.",
                word: "Передать дальше",
              },
            ].map((step, i) => (
              <motion.article
                className="story-step"
                key={step.title}
                ref={(element) => {
                  stepElements.current[i] = element;
                }}
                data-active={activeStep === i}
                aria-current={activeStep === i ? "step" : undefined}
                initial={reduced ? false : { opacity: 0.45, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                viewport={{ once: true, amount: 0.5 }}
              >
                <span className="step-track">
                  <step.icon size={25} />
                </span>
                <div>
                  <span className="step-word">{step.word}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
        <section className="goal-section">
          <div>
            <Sparkles size={30} />
            <h2>
              Начни с того,
              <br />
              что тебе нужно.
            </h2>
            <p>
              План помощи учитывает твои навыки, доступные часы и предложения
              сообщества.
            </p>
          </div>
          <div className="goal-preview">
            <div className="goal-input-preview">
              <span>Какая помощь тебе нужна?</span>
              <button aria-label="Составить план" onClick={start}>
                <ArrowUpRight />
              </button>
            </div>
            <div className="goal-explanation">
              <div>
                <span className="mini-orbit" />
                <strong>Твоя цель</strong>
              </div>
              <div className="goal-divider" />
              <div>
                <HandHeart size={20} />
                <strong>Твой вклад</strong>
              </div>
              <div className="goal-divider" />
              <div>
                <Check size={20} />
                <strong>Нужная помощь</strong>
              </div>
            </div>
            <button className="button light" onClick={start}>
              Составить мой план
            </button>
          </div>
        </section>
        <section id="trust" className="trust-section">
          <div className="trust-head">
            <ShieldCheck size={34} />
            <h2>
              Доверие начинается
              <br />с ясных договорённостей.
            </h2>
          </div>
          <div className="trust-lines">
            <article>
              <h3>Цена известна заранее</h3>
              <p>
                Время, сложность и итоговая сумма — в понятном расчёте до
                бронирования.
              </p>
            </article>
            <article>
              <h3>Часы под контролем</h3>
              <p>
                FH резервируются на время заказа. Перевод происходит после
                подтверждения выполнения.
              </p>
            </article>
            <article>
              <h3>Спор можно разобрать</h3>
              <p>
                Условия и переписка сохраняются. Жалобы рассматривает модератор.
              </p>
            </article>
          </div>
        </section>
        <section className="closing-section">
          <Mark large />
          <h2>
            Ты кому-то нужен.
            <br />
            Кто-то нужен тебе.
          </h2>
          <button className="button primary large-button" onClick={start}>
            Присоединиться
            <ArrowUpRight size={20} />
          </button>
        </section>
      </main>
      <footer className="landing-footer">
        <Brand
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        />
        <p>Помощь, которая идёт дальше.</p>
        <span>Для участников от 18 лет</span>
      </footer>
    </div>
  );
}
