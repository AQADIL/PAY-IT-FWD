import { useEffect, useRef, useState } from "react";
import {
  BlockParticipant,
  BookingAppeal,
  PrivateEvidence,
  ProfileControls,
  RestrictParticipant,
  TaskModerationActions,
} from "./safety";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  FileCheck2,
  HandHeart,
  History,
  MessageCircle,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { api, date, fh, post, requestId, statusName } from "./api";
import type { Booking, Config, Offer, User } from "./api";
import {
  Empty,
  ErrorNotice,
  Field,
  Loading,
  Modal,
  PageHeading,
  Submit,
  Success,
  useResource,
  useSubmission,
} from "./ui";

type PageProps = {
  user: User;
  config: Config | null;
  navigate: (route: any) => void;
  refreshUser: () => Promise<void>;
};
const categoryIcon = (category: string) =>
  category.includes("learn")
    ? "book"
    : category.includes("tech")
      ? "tech"
      : "care";
function Status({ value }: { value: string }) {
  return (
    <span className={`status status-${value}`}>
      {statusName[value] || value}
    </span>
  );
}
function ScoreFields() {
  return (
    <div className="form-grid three">
      {[
        {
          name: "skill",
          label: "Навык",
          options: [
            "Базовые действия",
            "Знакомые инструменты",
            "Продвинутая техника",
          ],
        },
        {
          name: "mental",
          label: "Умственная нагрузка",
          options: ["Обычные шаги", "Выбор и проверки", "Сложный анализ"],
        },
        {
          name: "physical",
          label: "Физическая нагрузка",
          options: ["Лёгкая", "Умеренная", "Длительная"],
        },
      ].map((field) => (
        <Field key={field.name} label={field.label}>
          <select name={field.name} defaultValue="0">
            {field.options.map((label, value) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      ))}
    </div>
  );
}
function EmptyOffers({ onCreate }: { onCreate: () => void }) {
  return (
    <Empty
      icon={<HandHeart size={34} />}
      title="Помощь начинается с тебя"
      action={
        <button className="button primary" onClick={onCreate}>
          <Plus size={18} />
          Предложить помощь
        </button>
      }
    >
      В сообществе пока нет подходящих предложений. Добавь свой навык — его
      может искать другой человек.
    </Empty>
  );
}

export function HomePage({ user, navigate }: PageProps) {
  const [plan, setPlan] = useState<any>(null);
  const submission = useSubmission();
  const history = useResource<any[]>("/agent/plans", []);
  return (
    <>
      <PageHeading title={`${user.name.split(" ")[0]}, что тебе нужно?`}>
        Начни с цели. Мы найдём, чем сообщество может помочь.
      </PageHeading>
      <div className="home-layout">
        <section className="planner-panel">
          <div className="planner-symbol">
            <Sparkles size={28} />
          </div>
          <form
            onSubmit={submission.submit(async (data) => {
              const result = await post("/agent/plan", {
                goal: data.get("goal"),
                skills: user.skills || undefined,
                deadline: data.get("deadline") || undefined,
              });
              setPlan(result);
              void history.reload();
            })}
          >
            <label className="sr-only" htmlFor="goal">
              Какая помощь тебе нужна?
            </label>
            <textarea
              id="goal"
              name="goal"
              required
              minLength={8}
              maxLength={2000}
              placeholder="Например, подготовиться к собеседованию на английском"
              rows={3}
            />
            <div className="planner-footer">
              <label className="deadline-field">
                <CalendarDays size={17} />
                <input
                  name="deadline"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  aria-label="Желаемый срок"
                />
              </label>
              <button className="button primary" disabled={submission.busy}>
                {submission.busy ? "Ищем варианты" : "Составить план"}
                <Sparkles size={17} />
              </button>
            </div>
          </form>
          <ErrorNotice message={submission.error} />
          {submission.busy && (
            <div className="agent-progress" role="status">
              <span />
              <p>Проверяем предложения, задания и доступные часы.</p>
            </div>
          )}
        </section>
        <aside className="balance-summary">
          <div className="balance-heading">
            <Clock3 size={21} />
            <span>Можно использовать</span>
          </div>
          <div className="balance-number">
            {fh(user.available_fh)}
            <span>FH</span>
          </div>
          <p>
            {Number(user.available_fh) > 0
              ? "На помощь, которая нужна тебе."
              : "Первые часы можно заработать на заданиях сообщества."}
          </p>
          <button
            className="text-button"
            onClick={() =>
              navigate(Number(user.available_fh) > 0 ? "explore" : "community")
            }
          >
            {Number(user.available_fh) > 0
              ? "Найти помощь"
              : "Заработать первые FH"}
            <ArrowUpRight size={18} />
          </button>
        </aside>
      </div>
      {plan && <PlanResult plan={plan} navigate={navigate} />}
      <div className="section-heading">
        <h2>Твой следующий шаг</h2>
      </div>
      <div className="next-actions">
        <button onClick={() => navigate("explore")}>
          <Compass />
          <span>
            <strong>Найти помощь</strong>
            <small>Посмотреть предложения сообщества</small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={() => navigate("profile")}>
          <HandHeart />
          <span>
            <strong>Рассказать о навыках</strong>
            <small>Помочь агенту подобрать подходящее задание</small>
          </span>
          <ChevronRight />
        </button>
      </div>
      {history.data.length > 0 && (
        <section className="plan-history">
          <div className="section-heading">
            <h2>Сохранённые планы</h2>
            <History size={20} />
          </div>
          {history.data.map((item: any) => (
            <button
              className="history-row"
              key={item.id}
              onClick={() => setPlan(item.result || item.plan || item)}
            >
              <span>{item.goal || item.summary || "План помощи"}</span>
              <ChevronRight size={18} />
            </button>
          ))}
        </section>
      )}
    </>
  );
}
function PlanResult({
  plan,
  navigate,
}: {
  plan: any;
  navigate: PageProps["navigate"];
}) {
  return (
    <section className="plan-result">
      <div className="section-heading">
        <h2>Путь к твоей цели</h2>
        <Sparkles size={22} />
      </div>
      <p className="plan-summary">{plan.summary}</p>
      <div className="plan-path">
        {(plan.steps || []).map((step: any, index: number) => (
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="plan-step"
            key={`${index}-${step.title}`}
          >
            <span className="step-number">{index + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {step.fh && (
                <span className="price-inline">{fh(step.fh)} FH</span>
              )}
              {(step.offer_id || step.task_id) && (
                <button
                  className="text-button"
                  onClick={() =>
                    navigate(
                      step.offer_id
                        ? `explore?offer=${encodeURIComponent(step.offer_id)}`
                        : `community?task=${encodeURIComponent(step.task_id)}`,
                    )
                  }
                >
                  Посмотреть {step.offer_id ? "услугу" : "задание"}
                  <ArrowUpRight size={16} />
                </button>
              )}
            </div>
          </motion.article>
        ))}
      </div>
      {plan.constraints?.length > 0 && (
        <div className="plan-constraints">
          {plan.constraints.map((item: string, index: number) => (
            <p key={index}>{item}</p>
          ))}
        </div>
      )}
      {plan.trace?.length > 0 && (
        <details className="agent-trace">
          <summary>На чём основан план</summary>
          {plan.trace.map((entry: any, index: number) => (
            <p key={index}>
              <Check size={15} />
              {entry.summary}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}

export function ExplorePage({ user, config, refreshUser }: PageProps) {
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState(""),
    [create, setCreate] = useState(false),
    [selected, setSelected] = useState<Offer | null>(null);
  const resource = useResource<Offer[]>("/offers", []);
  useEffect(() => {
    const id = new URLSearchParams(location.hash.split("?")[1]).get("offer");
    if (id) {
      const match = resource.data.find((offer) => offer.id === id);
      if (match) setSelected(match);
    }
  }, [resource.data]);
  const offers = resource.data.filter(
    (offer) =>
      (!category || offer.category === category) &&
      `${offer.title} ${offer.description} ${offer.provider_name}`
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Люди, которые помогут"
        action={
          <button className="button primary" onClick={() => setCreate(true)}>
            <Plus size={18} />
            Предложить помощь
          </button>
        }
      >
        Найди нужный навык и согласуй обмен.
      </PageHeading>
      <div className="explore-toolbar">
        <label className="search-field">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Какую помощь ищешь?"
            aria-label="Поиск услуг"
          />
        </label>
        <div className="category-tabs">
          <button
            className={!category ? "selected" : ""}
            onClick={() => setCategory("")}
          >
            Все
          </button>
          {config?.categories.map((item) => (
            <button
              key={item.id}
              className={category === item.id ? "selected" : ""}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <ErrorNotice message={resource.error} retry={resource.reload} />
      {resource.loading ? (
        <Loading />
      ) : offers.length === 0 ? (
        <EmptyOffers onCreate={() => setCreate(true)} />
      ) : (
        <div className="offers-grid">
          {offers.map((offer) => (
            <button
              className={`offer-card category-${categoryIcon(offer.category)}`}
              key={offer.id}
              onClick={() => setSelected(offer)}
            >
              <div className="offer-art">
                <span className="offer-letter">{offer.title.slice(0, 1)}</span>
                <span className="offer-mode">
                  {offer.mode === "online"
                    ? "Онлайн"
                    : offer.city || "Личная встреча"}
                </span>
              </div>
              <div className="offer-body">
                <span className="offer-category">
                  {config?.categories.find((x) => x.id === offer.category)
                    ?.label || offer.category}
                </span>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                <div className="offer-person">
                  <span className="avatar small-avatar">
                    {offer.provider_name?.slice(0, 1)}
                  </span>
                  <span>{offer.provider_name}</span>
                </div>
                <div className="offer-bottom">
                  <strong>
                    {fh(offer.price_fh)} <small>FH</small>
                  </strong>
                  <span>
                    <Clock3 size={14} />
                    {offer.minutes} мин
                  </span>
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      {create && (
        <OfferForm
          user={user}
          config={config}
          close={() => setCreate(false)}
          saved={() => {
            void resource.reload();
          }}
        />
      )}
      {selected && (
        <OfferDetail
          offer={selected}
          user={user}
          close={() => setSelected(null)}
          refreshUser={refreshUser}
        />
      )}
    </>
  );
}

function OfferForm({
  user,
  config,
  close,
  saved,
}: {
  user: User;
  config: Config | null;
  close: () => void;
  saved: () => void;
}) {
  const submission = useSubmission();
  const quoteAgent = useSubmission();
  const [proposal, setProposal] = useState<any>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const previewSequence = useRef(0);
  const [quote, setQuote] = useState<any>(null),
    [quoteError, setQuoteError] = useState("");
  async function preview(form: HTMLFormElement) {
    const sequence = ++previewSequence.current;
    const data = new FormData(form);
    try {
      const result = await post("/quotes/preview", {
        minutes: Number(data.get("minutes")),
        skill: Number(data.get("skill")),
        mental: Number(data.get("mental")),
        physical: Number(data.get("physical")),
      });
      if (sequence !== previewSequence.current) return;
      setQuote(result);
      setQuoteError("");
    } catch (reason) {
      setQuoteError(
        reason instanceof Error ? reason.message : "Не удалось рассчитать цену",
      );
    }
  }
  useEffect(() => {
    if (formRef.current) void preview(formRef.current);
  }, []);
  return (
    <Modal title="Чем ты можешь помочь?" close={close}>
      <form
        ref={formRef}
        onSubmit={submission.submit(async (data) => {
          const body = Object.fromEntries(data.entries());
          await post("/offers", {
            ...body,
            minutes: Number(body.minutes),
            skill: Number(body.skill),
            mental: Number(body.mental),
            physical: Number(body.physical),
            founder_backed: body.founder_backed === "on",
          });
          saved();
          submission.setSuccess(
            "Предложение отправлено на проверку. После одобрения оно появится в сообществе.",
          );
        })}
        onChange={(event) => {
          const name = (event.target as unknown as HTMLInputElement).name;
          if (["minutes", "skill", "mental", "physical"].includes(name))
            void preview(event.currentTarget);
        }}
      >
        <Field label="Название услуги">
          <input
            name="title"
            required
            minLength={5}
            maxLength={140}
            placeholder="Например, разберём твоё резюме"
          />
        </Field>
        <Field label="Что получит человек">
          <textarea
            name="description"
            required
            minLength={20}
            maxLength={3000}
            rows={4}
            placeholder="Опиши результат, что входит в помощь и что понадобится заранее."
          />
        </Field>
        <div className="form-grid">
          <Field label="Направление">
            <select name="category" required defaultValue="">
              <option value="" disabled>
                Выбрать
              </option>
              {config?.categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Продолжительность, минут">
            <input
              name="minutes"
              type="number"
              min={15}
              max={480}
              step={15}
              defaultValue={60}
              required
            />
          </Field>
        </div>
        <ScoreFields />
        <button
          type="button"
          className="text-button"
          disabled={quoteAgent.busy}
          onClick={() =>
            quoteAgent.run(async () => {
              if (!formRef.current) return;
              const data = new FormData(formRef.current);
              setProposal(
                await post("/agent/quote", {
                  description: data.get("description"),
                  minutes: Number(data.get("minutes")),
                }),
              );
            })
          }
        >
          <Sparkles size={15} />
          {quoteAgent.busy ? "Разбираем задачу" : "Помочь оценить нагрузку"}
        </button>
        <ErrorNotice message={quoteAgent.error} />
        {proposal && (
          <div className="quote-proposal">
            <p>
              Предложение ИИ: навык {proposal.skill}, умственная нагрузка{" "}
              {proposal.mental}, физическая {proposal.physical}.
            </p>
            {proposal.reasons?.map((reason: string, index: number) => (
              <p key={index}>{reason}</p>
            ))}
            {proposal.clarification && <p>{proposal.clarification}</p>}
            <button
              type="button"
              className="text-button"
              onClick={() => {
                if (!formRef.current) return;
                for (const name of ["skill", "mental", "physical"]) {
                  const input = formRef.current.elements.namedItem(
                    name,
                  ) as HTMLSelectElement;
                  input.value = String(proposal[name]);
                }
                void preview(formRef.current);
              }}
            >
              Применить предложенные оценки
            </button>
          </div>
        )}
        <p className="field-hint">
          Оценки относятся к этой задаче. Модератор проверит расчёт перед
          публикацией.
        </p>
        <div className="form-grid">
          <Field label="Формат">
            <select name="mode">
              <option value="online">Онлайн</option>
              <option value="public">В общественном месте</option>
            </select>
          </Field>
          <Field label="Город">
            <input name="city" maxLength={100} />
          </Field>
        </div>
        <Field label="Когда удобно">
          <input
            name="availability"
            required
            maxLength={500}
            placeholder="Дни и время, часовой пояс"
          />
        </Field>
        <Field
          label="Пример работы"
          hint="Ссылка поможет модератору проверить заявленный навык."
        >
          <input
            name="evidence_url"
            type="url"
            maxLength={2000}
            placeholder="Ссылка на пример или портфолио"
          />
        </Field>
        {user.role === "founder" && (
          <label className="checkbox-label">
            <input name="founder_backed" type="checkbox" />
            Передать один сеанс в обеспечение фонда. Заработанные за него FH
            погасят обязательства сообщества.
          </label>
        )}
        {quote && (
          <div className="quote-receipt">
            <div>
              <span>Стоимость помощи</span>
              <strong>{fh(quote.price_fh)} FH</strong>
            </div>
            <p>
              {fh(quote.rate_fh)} FH за час · правило {quote.rule_version}
            </p>
          </div>
        )}
        <ErrorNotice message={quoteError || submission.error} />
        {submission.success ? (
          <Success>{submission.success}</Success>
        ) : (
          <Submit busy={submission.busy}>Отправить на проверку</Submit>
        )}
      </form>
    </Modal>
  );
}
function OfferDetail({
  offer,
  user,
  close,
  refreshUser,
}: {
  offer: Offer;
  user: User;
  close: () => void;
  refreshUser: () => Promise<void>;
}) {
  const submission = useSubmission();
  const bookingRequest = useRef(requestId());
  return (
    <Modal title={offer.title} close={close}>
      <div className="detail-provider">
        <span className="avatar">{offer.provider_name?.slice(0, 1)}</span>
        <div>
          <strong>{offer.provider_name}</strong>
          <p>{offer.mode === "online" ? "Онлайн" : offer.city}</p>
        </div>
        <strong className="detail-price">{fh(offer.price_fh)} FH</strong>
      </div>
      <p className="detail-description">{offer.description}</p>
      {offer.provider_id === user.id && offer.status !== "approved" && (
        <div className="notice">
          <Status value={offer.status} />
          {offer.moderation_reason}
        </div>
      )}
      {offer.founder_backed && (
        <p className="notice">
          Вклад основателя: этот обмен поддерживает фонд первых заданий.
        </p>
      )}
      {!!offer.review_count && (
        <p className="field-hint">
          Оценка {offer.rating} из 5 · отзывов: {offer.review_count}
        </p>
      )}
      <div className="detail-meta">
        <span>
          <Clock3 size={17} />
          {offer.minutes} минут
        </span>
        <span>
          <CalendarDays size={17} />
          {offer.availability}
        </span>
      </div>
      <details className="quote-details">
        <summary>Как рассчитана стоимость</summary>
        <p>
          Навык {offer.skill} · умственная нагрузка {offer.mental} · физическая
          нагрузка {offer.physical}
        </p>
        <p>Часы × (1 + 0,25 × навык + 0,25 × большая из нагрузок).</p>
      </details>
      {offer.evidence_url && (
        <a
          className="action-link"
          href={offer.evidence_url}
          target="_blank"
          rel="noreferrer"
        >
          Пример работы
          <ArrowUpRight size={17} />
        </a>
      )}
      {offer.provider_id !== user.id ? (
        <form
          className="booking-form"
          onSubmit={submission.submit(async (data) => {
            await post("/bookings", {
              offer_id: offer.id,
              scheduled_at: new Date(
                String(data.get("scheduled_at")),
              ).toISOString(),
              idempotency_key: bookingRequest.current,
            });
            await refreshUser();
            submission.setSuccess(
              "Запрос отправлен. Часы зарезервированы до подтверждения обмена.",
            );
          })}
        >
          <Field label="Предложить время встречи">
            <input
              name="scheduled_at"
              type="datetime-local"
              required
              min={new Date(
                Date.now() + 60000 - new Date().getTimezoneOffset() * 60000,
              )
                .toISOString()
                .slice(0, 16)}
            />
          </Field>
          <p className="field-hint">
            Доступно {fh(user.available_fh)} FH. При бронировании резервируется{" "}
            {fh(offer.price_fh)} FH.
          </p>
          <ErrorNotice message={submission.error} />
          {submission.success ? (
            <Success>{submission.success}</Success>
          ) : (
            <Submit busy={submission.busy}>Запросить обмен</Submit>
          )}
        </form>
      ) : (
        <p className="notice">Это твоё предложение.</p>
      )}
    </Modal>
  );
}

export function BookingsPage({ user, refreshUser }: PageProps) {
  const resource = useResource<Booking[]>("/bookings", []);
  const [selected, setSelected] = useState<string | null>(null),
    [filter, setFilter] = useState("active");
  const terminal = ["completed", "cancelled", "resolved"];
  const shown = resource.data.filter(
    (item) => filter === "all" || !terminal.includes(item.status),
  );
  return (
    <>
      <PageHeading title="Мои обмены">
        Все договорённости и сообщения — в одном месте.
      </PageHeading>
      <div className="category-tabs">
        <button
          className={filter === "active" ? "selected" : ""}
          onClick={() => setFilter("active")}
        >
          Активные
        </button>
        <button
          className={filter === "all" ? "selected" : ""}
          onClick={() => setFilter("all")}
        >
          Все обмены
        </button>
      </div>
      <ErrorNotice message={resource.error} retry={resource.reload} />
      {resource.loading ? (
        <Loading />
      ) : shown.length === 0 ? (
        <Empty
          icon={<HandHeart size={34} />}
          title="Здесь появится первый обмен"
        >
          Выбери услугу в сообществе или предложи свою помощь.
        </Empty>
      ) : (
        <div className="booking-list">
          {shown.map((item) => (
            <button
              key={item.id}
              className="booking-row"
              onClick={() => setSelected(item.id)}
            >
              <div className="booking-row-icon">
                <HandHeart size={23} />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>
                  {user.id === item.customer_id
                    ? item.provider_name
                    : item.customer_name}{" "}
                  · {date(item.scheduled_at)}
                </p>
              </div>
              <Status value={item.status} />
              <strong>{fh(item.price_fh)} FH</strong>
              <ChevronRight size={19} />
            </button>
          ))}
        </div>
      )}
      {selected && (
        <BookingDetail
          id={selected}
          user={user}
          close={() => setSelected(null)}
          refresh={async () => {
            await resource.reload();
            await refreshUser();
          }}
        />
      )}
    </>
  );
}
function BookingDetail({
  id,
  user,
  close,
  refresh,
}: {
  id: string;
  user: User;
  close: () => void;
  refresh: () => Promise<void>;
}) {
  const resource = useResource<Booking | null>(`/bookings/${id}`, null);
  const submission = useSubmission(),
    message = useSubmission(),
    review = useSubmission();
  const [reason, setReason] = useState(""),
    [messageText, setMessageText] = useState("");
  const booking = resource.data;
  async function action(value: string) {
    await submission.run(async () => {
      await post(`/bookings/${id}/action`, {
        action: value,
        reason: reason || undefined,
        idempotency_key: requestId(),
      });
      await resource.reload();
      await refresh();
      submission.setSuccess("Изменения сохранены.");
    });
  }
  const isProvider = booking?.provider_id === user.id;
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void resource.reload();
    }, 12000);
    return () => window.clearInterval(interval);
  }, [resource.reload]);
  return (
    <Modal title={booking?.title || "Обмен"} close={close}>
      {resource.loading && !booking ? (
        <Loading />
      ) : (
        <>
          <ErrorNotice message={resource.error} />
          {booking && (
            <>
              <div className="booking-summary">
                <Status value={booking.status} />
                <strong>{fh(booking.price_fh)} FH</strong>
              </div>
              <div className="detail-meta">
                <span>
                  <CalendarDays size={17} />
                  {date(booking.scheduled_at)}
                </span>
                <span>
                  <HandHeart size={17} />
                  {isProvider ? booking.customer_name : booking.provider_name}
                </span>
              </div>
              {booking.scope && (
                <p className="detail-description">{booking.scope}</p>
              )}
              {booking.reason && <p className="notice">{booking.reason}</p>}
              <div className="booking-actions">
                {booking.status === "requested" && isProvider && (
                  <button
                    className="button primary"
                    disabled={submission.busy}
                    onClick={() => action("accept")}
                  >
                    Принять обмен
                  </button>
                )}
                {booking.status === "confirmed" && (
                  <button
                    className="button primary"
                    disabled={
                      submission.busy ||
                      (isProvider
                        ? booking.provider_started
                        : booking.customer_started)
                    }
                    onClick={() => action("start")}
                  >
                    {(
                      isProvider
                        ? booking.provider_started
                        : booking.customer_started
                    )
                      ? "Начало подтверждено"
                      : "Подтвердить начало"}
                  </button>
                )}
                {["in_progress", "awaiting_confirmation"].includes(
                  booking.status,
                ) && (
                  <>
                    <p className="field-hint">
                      Перевод FH произойдёт после подтверждения обеих сторон.
                    </p>
                    <button
                      className="button primary"
                      disabled={
                        submission.busy ||
                        (isProvider
                          ? booking.provider_confirmed
                          : booking.customer_confirmed)
                      }
                      onClick={() => action("complete")}
                    >
                      {(
                        isProvider
                          ? booking.provider_confirmed
                          : booking.customer_confirmed
                      )
                        ? "Ожидаем вторую сторону"
                        : "Подтвердить выполнение"}
                    </button>
                  </>
                )}
                {[
                  "requested",
                  "confirmed",
                  "in_progress",
                  "awaiting_confirmation",
                ].includes(booking.status) && (
                  <details className="problem-details">
                    <summary>Отмена или проблема</summary>
                    <Field label="Что произошло">
                      <textarea
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        maxLength={3000}
                        rows={3}
                      />
                    </Field>
                    <div className="button-row">
                      {["requested", "confirmed"].includes(booking.status) && (
                        <button
                          disabled={submission.busy}
                          className="button outline"
                          onClick={() => action("cancel")}
                        >
                          Отменить обмен
                        </button>
                      )}
                      <button
                        disabled={submission.busy || reason.trim().length < 10}
                        className="button danger"
                        onClick={() => action("dispute")}
                      >
                        Открыть спор
                      </button>
                      {booking.status === "confirmed" && (
                        <button
                          disabled={
                            submission.busy || reason.trim().length < 10
                          }
                          className="button outline"
                          onClick={() => action("no_show")}
                        >
                          Сообщить о неявке
                        </button>
                      )}
                    </div>
                    <p className="field-hint">
                      Неявку можно сообщить через 15 минут после назначенного
                      времени. Спор рассматривает модератор.
                    </p>
                  </details>
                )}
              </div>
              <ErrorNotice message={submission.error} />
              {submission.success && <Success>{submission.success}</Success>}
              <section className="booking-chat">
                <h3>
                  <MessageCircle size={19} />
                  Переписка
                </h3>
                <div className="messages">
                  {booking.messages?.length ? (
                    booking.messages.map((item: any) => (
                      <div
                        key={item.id}
                        className={`message ${item.sender_id === user.id ? "own" : ""}`}
                      >
                        <span>{item.sender_name || "Участник"}</span>
                        <p>{item.text}</p>
                        <time>{date(item.created_at)}</time>
                      </div>
                    ))
                  ) : (
                    <p className="field-hint">
                      Уточни детали перед встречей. Переписка сохраняется в
                      заказе.
                    </p>
                  )}
                </div>
                <form
                  onSubmit={message.submit(async () => {
                    await post(`/bookings/${id}/messages`, {
                      text: messageText,
                    });
                    setMessageText("");
                    await resource.reload();
                  })}
                  className="message-form"
                >
                  <input
                    value={messageText}
                    onChange={(event) => setMessageText(event.target.value)}
                    required
                    maxLength={3000}
                    placeholder="Написать сообщение"
                    aria-label="Сообщение"
                  />
                  <button
                    className="button primary icon-only"
                    disabled={message.busy || !messageText.trim()}
                    aria-label="Отправить сообщение"
                  >
                    <Send size={18} />
                  </button>
                </form>
                <ErrorNotice message={message.error} />
              </section>
              {["completed", "resolved"].includes(booking.status) &&
                !booking.reviews?.some(
                  (item) => item.author_id === user.id,
                ) && (
                  <form
                    className="review-form"
                    onSubmit={review.submit(async (data) => {
                      await post(`/bookings/${id}/review`, {
                        rating: Number(data.get("rating")),
                        text: data.get("text"),
                      });
                      review.setSuccess("Отзыв сохранён. Спасибо!");
                    })}
                  >
                    <h3>Как прошла помощь?</h3>
                    <p className="field-hint">
                      Отзывы открываются после ответа обоих участников или через
                      14 дней.
                    </p>
                    <Field label="Оценка">
                      <select name="rating" defaultValue="5">
                        {[5, 4, 3, 2, 1].map((value) => (
                          <option key={value} value={value}>
                            {value} из 5
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Отзыв">
                      <textarea
                        name="text"
                        required
                        minLength={3}
                        maxLength={1000}
                      />
                    </Field>
                    <ErrorNotice message={review.error} />
                    {review.success ? (
                      <Success>{review.success}</Success>
                    ) : (
                      <Submit busy={review.busy}>Оставить отзыв</Submit>
                    )}
                  </form>
                )}
              {booking.reviews?.map((item) => (
                <div className="notice" key={item.id}>
                  <div>
                    <strong>{item.rating} из 5</strong>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
              <BookingAppeal booking={booking} reload={resource.reload} />
              <PrivateEvidence booking={booking} reload={resource.reload} />
              <BlockParticipant
                id={isProvider ? booking.customer_id : booking.provider_id}
                name={
                  isProvider ? booking.customer_name : booking.provider_name
                }
              />
              {booking.events && booking.events.length > 0 && (
                <details className="agent-trace">
                  <summary>История обмена</summary>
                  {booking.events.map((item: any, index: number) => (
                    <p key={item.id || index}>
                      {date(item.created_at)} ·{" "}
                      {item.text ||
                        item.description ||
                        statusName[item.action] ||
                        item.action ||
                        item.type}
                    </p>
                  ))}
                </details>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  );
}

export function WalletPage({ navigate }: PageProps) {
  const resource = useResource<any>("/wallet", null);
  return (
    <>
      <PageHeading title="Твои Forward Hours">
        Часы, заработанные настоящей помощью.
      </PageHeading>
      <ErrorNotice message={resource.error} retry={resource.reload} />
      {resource.loading ? (
        <Loading />
      ) : (
        resource.data && (
          <>
            <div className="wallet-hero">
              <div>
                <span>Доступно для обмена</span>
                <h2>
                  {fh(resource.data.available_fh)}
                  <small>FH</small>
                </h2>
                <button
                  className="button light"
                  onClick={() => navigate("explore")}
                >
                  Найти помощь
                  <ArrowUpRight size={17} />
                </button>
              </div>
              <div className="wallet-reserve">
                <Clock3 size={26} />
                <strong>{fh(resource.data.held_fh)} FH</strong>
                <span>Зарезервировано в заказах</span>
              </div>
              <div className="wallet-watermark" aria-hidden="true">
                FH
              </div>
            </div>
            <div className="section-heading">
              <h2>История часов</h2>
              <History size={21} />
            </div>
            {resource.data.entries?.length ? (
              <div className="ledger-list">
                {resource.data.entries.map((entry: any, index: number) => (
                  <div className="ledger-row" key={entry.id || index}>
                    <span className="ledger-icon">
                      <Clock3 size={20} />
                    </span>
                    <div>
                      <strong>
                        {entry.description ||
                          entry.title ||
                          entry.kind ||
                          "Операция FH"}
                      </strong>
                      <small>{date(entry.created_at)}</small>
                    </div>
                    <strong
                      className={Number(entry.amount_fh) > 0 ? "positive" : ""}
                    >
                      {Number(entry.amount_fh) > 0 ? "+" : ""}
                      {fh(entry.amount_fh ?? entry.amount)} FH
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                icon={<Wallet size={34} />}
                title="Первый вклад впереди"
                action={
                  <button
                    className="button primary"
                    onClick={() => navigate("community")}
                  >
                    Посмотреть задания
                  </button>
                }
              >
                После подтверждённой помощи здесь появятся заработанные часы.
              </Empty>
            )}
          </>
        )
      )}
    </>
  );
}

export function CommunityPage({ user, refreshUser }: PageProps) {
  const resource = useResource<any[]>("/community/tasks", []),
    submission = useSubmission();
  const [selected, setSelected] = useState<any>(null);
  useEffect(() => {
    const id = new URLSearchParams(location.hash.split("?")[1]).get("task");
    if (id && !resource.loading) {
      const element = document.getElementById(`task-${id}`);
      element?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "center",
      });
    }
  }, [resource.data, resource.loading]);
  return (
    <>
      <PageHeading title="Первый вклад">
        Помоги сообществу и заработай первые Forward Hours.
      </PageHeading>
      <div className="community-intro">
        <HandHeart size={32} />
        <p>
          Задания оплачиваются из фонда сообщества после проверки результата
          двумя основателями. До начала ты видишь объём работы и стоимость.
        </p>
      </div>
      <ErrorNotice
        message={resource.error || submission.error}
        retry={resource.reload}
      />
      {resource.loading ? (
        <Loading />
      ) : resource.data.length === 0 ? (
        <Empty
          icon={<HandHeart size={34} />}
          title="Новые задания появятся здесь"
        >
          Основатели публикуют конкретные задачи сообщества. Пока можно
          заполнить навыки в профиле.
        </Empty>
      ) : (
        <div className="tasks-list">
          {resource.data.map((task) => (
            <article
              className={`task-row ${new URLSearchParams(location.hash.split("?")[1]).get("task") === task.id ? "task-highlight" : ""}`}
              id={`task-${task.id}`}
              key={task.id}
            >
              <div>
                <Status value={task.status} />
                <h3>{task.title}</h3>
                <p>{task.description}</p>
                {task.status_reason && (
                  <p className="notice">{task.status_reason}</p>
                )}
                {task.status === "claimed" && task.due_at && (
                  <p className="field-hint">
                    Передать результат до {date(task.due_at)}. Затем несданное
                    задание возвращается в сообщество.
                  </p>
                )}
                <span className="field-hint">
                  {task.minutes} минут
                  {task.approval_count !== undefined
                    ? ` · подтверждений ${task.approval_count}/2`
                    : ""}
                </span>
              </div>
              <div className="task-action">
                <strong>{fh(task.price_fh)} FH</strong>
                {task.status === "open" && (
                  <button
                    className="button primary"
                    disabled={submission.busy}
                    onClick={() =>
                      submission.run(async () => {
                        await post(`/community/tasks/${task.id}/claim`);
                        await resource.reload();
                      })
                    }
                  >
                    Взять задание
                  </button>
                )}
                {task.claimant_id === user.id && task.status === "claimed" && (
                  <button
                    className="button primary"
                    onClick={() => setSelected(task)}
                  >
                    Передать результат
                  </button>
                )}
                {task.claimant_id === user.id && task.status === "claimed" && (
                  <button
                    className="text-button"
                    disabled={submission.busy}
                    onClick={() =>
                      submission.run(async () => {
                        await post(`/community/tasks/${task.id}/cancel`);
                        await resource.reload();
                      })
                    }
                  >
                    Вернуть задание в сообщество
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {selected && (
        <TaskSubmission
          task={selected}
          close={() => setSelected(null)}
          saved={async () => {
            await resource.reload();
            await refreshUser();
          }}
        />
      )}
    </>
  );
}
function TaskSubmission({
  task,
  close,
  saved,
}: {
  task: any;
  close: () => void;
  saved: () => Promise<void>;
}) {
  const form = useSubmission();
  return (
    <Modal title="Результат задания" close={close}>
      <h3>{task.title}</h3>
      <form
        onSubmit={form.submit(async (data) => {
          await post(`/community/tasks/${task.id}/submit`, {
            evidence: data.get("evidence"),
          });
          await saved();
          form.setSuccess("Результат передан на проверку.");
        })}
      >
        <Field
          label="Что сделано"
          hint="Опиши результат и добавь ссылку на материалы, если они есть."
        >
          <textarea
            name="evidence"
            rows={5}
            required
            minLength={10}
            maxLength={4000}
          />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>Отправить результат</Submit>
        )}
      </form>
    </Modal>
  );
}

export function ProfilePage({ user, refreshUser, navigate }: PageProps) {
  const form = useSubmission();
  return (
    <>
      <PageHeading title="Твой профиль">
        Пусть люди знают, с чем к тебе обратиться.
      </PageHeading>
      <div className="profile-layout">
        <form
          className="profile-form"
          onSubmit={form.submit(async (data) => {
            await api("/profile", {
              method: "PATCH",
              body: JSON.stringify(Object.fromEntries(data.entries())),
            });
            await refreshUser();
            form.setSuccess("Профиль обновлён.");
          })}
        >
          <div className="profile-identity">
            <span className="avatar profile-avatar">
              {user.name.slice(0, 1)}
            </span>
            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
            </div>
          </div>
          <Field label="Имя">
            <input
              name="name"
              defaultValue={user.name}
              required
              minLength={2}
              maxLength={100}
            />
          </Field>
          <Field label="Город">
            <input name="city" defaultValue={user.city || ""} maxLength={100} />
          </Field>
          <Field label="Чем можешь помочь">
            <textarea
              name="skills"
              defaultValue={user.skills || ""}
              rows={3}
              maxLength={2000}
              placeholder="Конкретные навыки и твой опыт"
            />
          </Field>
          <Field label="О себе">
            <textarea
              name="bio"
              defaultValue={user.bio || ""}
              rows={3}
              maxLength={2000}
            />
          </Field>
          <ErrorNotice message={form.error} />
          {form.success && <Success>{form.success}</Success>}
          <Submit busy={form.busy}>Сохранить профиль</Submit>
        </form>
        <aside className="profile-safety">
          <ShieldCheck size={29} />
          <h3>Знакомиться безопасно</h3>
          <p>
            Заранее согласуй результат и место встречи. Для очной помощи выбирай
            общественное место.
          </p>
          <p>
            Сохраняй договорённости в переписке заказа. При проблеме открой спор
            из карточки обмена.
          </p>
          <p>
            Контактные данные, пароли и доступ к банковским приложениям остаются
            у владельца.
          </p>
          <button
            className="button outline"
            onClick={() => navigate("community")}
          >
            Задания сообщества
          </button>
          {["founder", "moderator"].includes(user.role) && (
            <button
              className="button outline"
              onClick={() => navigate("moderation")}
            >
              Открыть модерацию
            </button>
          )}
          <ProfileControls />
        </aside>
      </div>
    </>
  );
}

export function ModerationPage({ user }: PageProps) {
  const resource = useResource<any>("/moderation", null);
  const [tab, setTab] = useState("offers"),
    [create, setCreate] = useState(false),
    [selected, setSelected] = useState<{ type: string; item: any } | null>(
      null,
    );
  const submission = useSubmission();
  if (!["founder", "moderator"].includes(user.role))
    return (
      <Empty icon={<ShieldCheck size={34} />} title="Доступ для модераторов">
        Эта часть сообщества доступна уполномоченным участникам.
      </Empty>
    );
  return (
    <>
      <PageHeading
        title="Модерация"
        action={
          user.role === "founder" ? (
            <button className="button primary" onClick={() => setCreate(true)}>
              <Plus size={17} />
              Создать задание
            </button>
          ) : undefined
        }
      >
        Проверяй условия, опирайся на доказательства.
      </PageHeading>
      <ErrorNotice
        message={resource.error || submission.error}
        retry={resource.reload}
      />
      {resource.loading ? (
        <Loading />
      ) : (
        resource.data && (
          <>
            {resource.data.fund && (
              <div className="fund-summary">
                <div>
                  <span>Обязательства фонда</span>
                  <strong>{fh(resource.data.fund.debt_fh)} FH</strong>
                </div>
                <div>
                  <span>В резерве</span>
                  <strong>{fh(resource.data.fund.reserved_fh)} FH</strong>
                </div>
                <div>
                  <span>Доступно для заданий</span>
                  <strong>{fh(resource.data.fund.available_fh)} FH</strong>
                </div>
              </div>
            )}
            {resource.data.fund && (
              <p className="fund-explanation">
                Обеспечение реальными услугами:{" "}
                {fh(resource.data.fund.backing_fh)} FH. Лимит фонда:{" "}
                {fh(resource.data.fund.limit_fh)} FH. Чтобы открыть задания,
                основатель предлагает свой сеанс в обеспечение, а другой
                модератор одобряет его.
              </p>
            )}
            <div className="category-tabs">
              {[
                { id: "offers", label: "Предложения" },
                { id: "disputes", label: "Споры" },
                { id: "appeals", label: "Апелляции" },
                { id: "tasks", label: "Задания фонда" },
              ].map((item) => (
                <button
                  key={item.id}
                  className={tab === item.id ? "selected" : ""}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                  <span>{resource.data[item.id]?.length || 0}</span>
                </button>
              ))}
            </div>
            {!resource.data[tab]?.length ? (
              <Empty icon={<FileCheck2 size={32} />} title="Очередь разобрана">
                Новые обращения появятся здесь.
              </Empty>
            ) : (
              <div className="moderation-list">
                {resource.data[tab].map((item: any) => (
                  <article className="moderation-row" key={item.id}>
                    <div>
                      <Status value={item.status || "pending"} />
                      <h3>{item.title || item.booking?.title}</h3>
                      <p>{item.description || item.reason || item.evidence}</p>
                      <small>
                        {item.provider_name ||
                          item.claimant_name ||
                          item.customer_name}
                      </small>
                    </div>
                    <strong>
                      {fh(item.price_fh ?? item.booking?.price_fh)} FH
                    </strong>
                    <button
                      className="button outline"
                      onClick={() => setSelected({ type: tab, item })}
                    >
                      Рассмотреть
                    </button>
                  </article>
                ))}
              </div>
            )}
          </>
        )
      )}
      {create && (
        <TaskCreate close={() => setCreate(false)} saved={resource.reload} />
      )}
      {selected && (
        <ModerationDecision
          selection={selected}
          close={() => setSelected(null)}
          saved={resource.reload}
          user={user}
        />
      )}
    </>
  );
}
function TaskCreate({
  close,
  saved,
}: {
  close: () => void;
  saved: () => Promise<void>;
}) {
  const form = useSubmission();
  return (
    <Modal title="Задание сообщества" close={close}>
      <form
        onSubmit={form.submit(async (data) => {
          const values = Object.fromEntries(data.entries());
          await post("/moderation/tasks", {
            ...values,
            minutes: Number(values.minutes),
            skill: Number(values.skill),
            mental: Number(values.mental),
            physical: Number(values.physical),
          });
          await saved();
          form.setSuccess("Задание опубликовано.");
        })}
      >
        <Field label="Название">
          <input name="title" required minLength={5} maxLength={140} />
        </Field>
        <Field label="Результат и критерии приёмки">
          <textarea
            name="description"
            required
            minLength={20}
            maxLength={3000}
          />
        </Field>
        <Field label="Продолжительность, минут">
          <input
            name="minutes"
            type="number"
            step={15}
            min={15}
            max={480}
            defaultValue={60}
            required
          />
        </Field>
        <ScoreFields />
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>Опубликовать задание</Submit>
        )}
      </form>
    </Modal>
  );
}
function ModerationDecision({
  selection,
  close,
  saved,
  user,
}: {
  selection: { type: string; item: any };
  close: () => void;
  saved: () => Promise<void>;
  user: User;
}) {
  const { type, item } = selection,
    form = useSubmission();
  const isDispute = type === "disputes" || type === "appeals";
  const booking = type === "appeals" ? item.booking : item;
  const detail = useResource<any>(
    isDispute ? `/bookings/${booking.id}` : "/health",
    null,
  );
  const ownApproval = item.approvals?.includes(user.id);
  return (
    <Modal title={item.title || booking.title || "Проверка"} close={close}>
      <p className="detail-description">{item.description || item.reason}</p>
      {type === "offers" && (
        <>
          <p className="field-hint">
            Навык {item.skill} · умственная нагрузка {item.mental} · физическая
            нагрузка {item.physical}
          </p>
          <p className="detail-description">
            {item.minutes} минут · {fh(item.price_fh)} FH
            {item.founder_backed ? " · обеспечение фонда" : ""}
          </p>
          {item.evidence_url && (
            <a
              className="action-link"
              href={item.evidence_url}
              target="_blank"
              rel="noreferrer"
            >
              Посмотреть пример работы
              <ArrowUpRight size={16} />
            </a>
          )}
        </>
      )}
      {type === "tasks" && (
        <>
          <div className="notice">
            {item.evidence || "Результат ещё не передан."}
          </div>
          <p className="field-hint">
            Подтверждений: {item.approval_count}/2. Нужны два разных основателя,
            не исполнитель.
            {ownApproval ? " Твоё подтверждение уже учтено." : ""}
          </p>
        </>
      )}
      {isDispute && (
        <>
          <ErrorNotice message={detail.error} />
          {detail.data?.scope && (
            <p className="detail-description">{detail.data.scope}</p>
          )}
          {detail.data?.messages?.map((message: any) => (
            <div className="message" key={message.id}>
              <span>{message.sender_name}</span>
              <p>{message.text}</p>
              <time>{date(message.created_at)}</time>
            </div>
          ))}
          {detail.data?.events
            ?.filter((event: any) => event.action === "evidence")
            .map((event: any) => (
              <div className="notice private-evidence" key={event.id}>
                <div>
                  <strong>
                    Доказательство:{" "}
                    {event.actor_id === booking.customer_id
                      ? booking.customer_name
                      : booking.provider_name}
                  </strong>
                  <p>{event.text}</p>
                  <time>{date(event.created_at)}</time>
                </div>
              </div>
            ))}
          {detail.data?.events?.length > 0 && (
            <details className="agent-trace">
              <summary>История обмена</summary>
              {detail.data.events
                .filter((event: any) => event.action !== "evidence")
                .map((event: any) => (
                  <p key={event.id}>
                    {date(event.created_at)} ·{" "}
                    {event.text || statusName[event.action] || event.action}
                  </p>
                ))}
            </details>
          )}
        </>
      )}
      <form
        onSubmit={form.submit(async (data) => {
          if (type === "offers") {
            await post(`/moderation/offers/${item.id}`, {
              approve: data.get("decision") === "approve",
              reason: data.get("reason"),
            });
          } else if (isDispute) {
            await post(
              `/moderation/${type === "appeals" ? "appeals" : "bookings"}/${item.id}`,
              {
                provider_fh: data.get("provider_fh"),
                reason: data.get("reason"),
              },
            );
          } else {
            await post(`/moderation/tasks/${item.id}/approve`);
          }
          await saved();
          form.setSuccess("Решение сохранено.");
        })}
      >
        {type === "offers" && (
          <Field label="Решение">
            <select name="decision">
              <option value="approve">Одобрить</option>
              <option value="reject">Вернуть на доработку</option>
            </select>
          </Field>
        )}
        {isDispute && (
          <Field
            label="Итоговая сумма исполнителю, FH"
            hint={`От 0 до ${fh(booking.price_fh)} FH. Остаток возвращается заказчику.`}
          >
            <input
              name="provider_fh"
              type="number"
              min={0}
              max={Number(booking.price_fh)}
              step={0.01}
              required
              defaultValue={booking.settled_fh || 0}
            />
          </Field>
        )}
        {type !== "tasks" && (
          <Field label="Основание решения">
            <textarea
              name="reason"
              minLength={10}
              maxLength={2000}
              required
              rows={4}
            />
          </Field>
        )}
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit
            busy={
              form.busy ||
              (type === "tasks" &&
                (user.role !== "founder" ||
                  item.status !== "submitted" ||
                  ownApproval))
            }
          >
            {type === "tasks" ? "Подтвердить результат" : "Сохранить решение"}
          </Submit>
        )}
      </form>
      {type === "tasks" && user.role === "founder" && (
        <TaskModerationActions task={item} saved={saved} />
      )}
      {isDispute && detail.data && (
        <RestrictParticipant booking={detail.data} />
      )}
    </Modal>
  );
}
