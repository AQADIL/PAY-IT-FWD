import { useLocale } from "./i18n";
import { p } from "./locales/pages";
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
  Mascot,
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
const CATALOG_PAGE_SIZE = 18;
const CATEGORY_ART = ["learning", "languages", "creative", "digital", "career", "household", "cooking", "moving", "repairs", "wellbeing"];
function CataloguePagination({ page, count, onChange }: { page: number; count: number; onChange: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(count / CATALOG_PAGE_SIZE));
  return <nav className="catalog-pagination" aria-label={p("catalogPagination")}>
    <span aria-live="polite">{p("catalogRange", { start: count ? (page - 1) * CATALOG_PAGE_SIZE + 1 : 0, end: Math.min(page * CATALOG_PAGE_SIZE, count), count })}</span>
    <div><button type="button" className="button secondary" disabled={page === 1} onClick={() => onChange(page - 1)}>{p("previousPage")}</button>
    <span>{p("catalogPage", { page, pages })}</span>
    <button type="button" className="button secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>{p("nextPage")}</button></div>
  </nav>;
}
function Status({ value }: { value: string }) {
  useLocale();
  return (
    <span className={`status status-${value}`}>
      {statusName[value] || value}
    </span>
  );
}
function ScoreFields({
  values,
}: { values?: Partial<Pick<Offer, "skill" | "mental" | "physical">> } = {}) {
  useLocale();
  return (
    <div className="form-grid three">
      {[
        {
          name: "skill",
          label: p("skill"),
          options: [
            p("basicActions"),
            p("familiarTools"),
            p("advancedTechnique"),
          ],
        },
        {
          name: "mental",
          label: p("mentalEffort"),
          options: [
            p("routineSteps"),
            p("decisionsAndChecks"),
            p("complexAnalysis"),
          ],
        },
        {
          name: "physical",
          label: p("physicalEffort"),
          options: [p("light"), p("moderate"), p("sustained")],
        },
      ].map((field) => (
        <Field key={field.name} label={field.label}>
          <select
            name={field.name}
            defaultValue={String(
              values?.[field.name as "skill" | "mental" | "physical"] ?? 0,
            )}
          >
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
  useLocale();
  return (
    <Empty
      icon={<HandHeart size={34} />}
      title={p("makeTheFirstOffer")}
      action={
        <button className="button primary" onClick={onCreate}>
          <Plus size={18} />
          {p("offerHelp")}
        </button>
      }
    >
      {p("noMatchingOffersYetShareASkill")}
    </Empty>
  );
}
export function HomePage({ user, navigate }: PageProps) {
  useLocale();
  const [plan, setPlan] = useState<any>(null);
  const submission = useSubmission();
  const history = useResource<any[]>("/agent/plans", []);
  return (
    <>
      <PageHeading title={p("greeting", { name: user.name.split(" ")[0] })}>
        {p("tellUsYourGoalFindThePeople")}
      </PageHeading>
      <div className="home-layout">
        <section className="planner-panel">
          <div className="planner-guide">
            <img
              className="planner-illustration"
              src="/fwd-plan.webp"
              width="160"
              height="107"
              alt=""
            />
            <div>
              <strong>{p("plannerGuide")}</strong>
              <p>{p("whatDoYouNeedHelpWith")}</p>
            </div>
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
              {p("whatDoYouNeedHelpWith")}
            </label>
            <textarea
              id="goal"
              name="goal"
              required
              minLength={8}
              maxLength={2000}
              placeholder={p("forExamplePrepareForAnInterviewIn")}
              rows={3}
            />
            <div className="planner-footer">
              <label className="deadline-field">
                <CalendarDays size={17} />
                <input
                  name="deadline"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  aria-label={p("byWhen")}
                />
              </label>
              <button className="button primary" disabled={submission.busy}>
                {submission.busy ? p("findingAWay") : p("makeAPlan")}
                <Sparkles size={17} />
              </button>
            </div>
          </form>
          <ErrorNotice message={submission.error} />
          {submission.busy && (
            <div className="agent-progress" role="status">
              <span />
              <p>{p("weCheckRealOffersTasksAndYour")}</p>
            </div>
          )}
        </section>
        <aside className="balance-summary">
          <div className="balance-heading">
            <Clock3 size={21} />
            <span>{p("readyToUse")}</span>
          </div>
          <div className="balance-number">
            {fh(user.available_fh)}
            <span>FH</span>
          </div>
          <p>
            {Number(user.available_fh) > 0
              ? p("forTheHelpYouNeed")
              : p("earnYourFirstHoursByCompletingA")}
          </p>
          <button
            className="text-button"
            onClick={() =>
              navigate(Number(user.available_fh) > 0 ? "explore" : "community")
            }
          >
            {Number(user.available_fh) > 0
              ? p("findHelp")
              : p("earnYourFirstFh")}
            <ArrowUpRight size={18} />
          </button>
        </aside>
      </div>
      {plan && <PlanResult plan={plan} navigate={navigate} />}
      <div className="section-heading">
        <h2>{p("yourNextMove")}</h2>
      </div>
      <div className="next-actions">
        <button onClick={() => navigate("explore")}>
          <Compass />
          <span>
            <strong>{p("findHelp")}</strong>
            <small>{p("exploreTheCommunitysOffers")}</small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={() => navigate("bridge")}>
          <HandHeart />
          <span>
            <strong>{p("homeBridgeTitle")}</strong>
            <small>{p("homeBridgeHint")}</small>
          </span>
          <ChevronRight />
        </button>
      </div>
      {history.data.length > 0 && (
        <section className="plan-history">
          <div className="section-heading">
            <h2>{p("savedPlans")}</h2>
            <History size={20} />
          </div>
          {history.data.map((item: any) => (
            <button
              className="history-row"
              key={item.id}
              onClick={() => setPlan(item.result || item.plan || item)}
            >
              <span>{item.goal || item.summary || p("yourHelpPlan")}</span>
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
  useLocale();
  return (
    <section className="plan-result">
      <div className="section-heading">
        <h2>{p("aWayToYourGoal")}</h2>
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
                  {p("view") + " "}
                  {step.offer_id ? p("offer") : p("task")}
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
          <summary>{p("whatThisPlanIsBasedOn")}</summary>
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
  useLocale();
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState(""),
    [create, setCreate] = useState(false),
    [selected, setSelected] = useState<Offer | null>(null);
  const resource = useResource<Offer[]>("/offers", []);
  const [page, setPage] = useState(1);
  const catalogueRef = useRef<HTMLDivElement>(null);
  useEffect(() => setPage(1), [search, category]);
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
  const currentPage = Math.min(page, Math.max(1, Math.ceil(offers.length / CATALOG_PAGE_SIZE)));
  const shownOffers = offers.slice((currentPage - 1) * CATALOG_PAGE_SIZE, currentPage * CATALOG_PAGE_SIZE);
  function changePage(next: number) { setPage(next); catalogueRef.current?.scrollIntoView({ block: "start", behavior: "instant" }); }
  return (
    <>
      <PageHeading
        title={p("goodPeopleUsefulSkills")}
        action={
          <button className="button primary" onClick={() => setCreate(true)}>
            <Plus size={18} />
            {p("offerHelp")}
          </button>
        }
      >
        {p("findASkillYouNeedArrangeAn")}
      </PageHeading>
      <div className="explore-toolbar" ref={catalogueRef}>
        <label className="search-field">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={p("whatHelpAreYouLookingFor")}
            aria-label={p("searchOffers")}
          />
        </label>
        <div
          className="category-tabs"
          role="group"
          aria-label={p("filterByCategory")}
        >
          <button
            type="button"
            aria-pressed={!category}
            className={!category ? "selected" : ""}
            onClick={() => setCategory("")}
          >
            {p("all")}
          </button>
          {config?.categories.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={category === item.id}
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
          {shownOffers.map((offer) => (
            <button
              className="offer-card"
              key={offer.id}
              onClick={() => setSelected(offer)}
            >
              <div className="offer-art">
                <span className="offer-illustration" aria-hidden="true" style={{ backgroundPosition: `${(Math.max(0, CATEGORY_ART.indexOf(offer.category)) % 5) * 25}% ${CATEGORY_ART.indexOf(offer.category) >= 5 ? 100 : 0}%` }} />
                <span className="offer-mode">
                  {offer.mode === "online"
                    ? p("online")
                    : offer.city || p("inPerson")}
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
                    {offer.minutes}
                    {" " + p("min")}
                  </span>
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      {!resource.loading && offers.length > 0 && <CataloguePagination page={currentPage} count={offers.length} onChange={changePage} />}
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
export type OfferDraft = Partial<
  Pick<
    Offer,
    | "title"
    | "description"
    | "category"
    | "minutes"
    | "skill"
    | "mental"
    | "physical"
    | "mode"
    | "city"
    | "availability"
    | "evidence_url"
  >
>;

export function OfferForm({
  user,
  config,
  close,
  saved,
  draft,
}: {
  user: User;
  config: Config | null;
  close: () => void;
  saved: () => void;
  draft?: OfferDraft;
}) {
  useLocale();
  const submission = useSubmission();
  const quoteAgent = useSubmission();
  const [step, setStep] = useState(0);
  const [proposal, setProposal] = useState<any>(null);
  const [quote, setQuote] = useState<any>(null);
  const [quoteError, setQuoteError] = useState("");
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [meetingMode, setMeetingMode] = useState(draft?.mode || "online");
  const [offerTitle, setOfferTitle] = useState(draft?.title || "");
  const formRef = useRef<HTMLFormElement>(null);
  const previewSequence = useRef(0);
  const headings = [p("wizardOne"), p("wizardTwo"), p("wizardThree")];
  const hints = [p("wizardOneHint"), p("wizardTwoHint"), p("wizardThreeHint")];

  async function preview(form: HTMLFormElement) {
    const sequence = ++previewSequence.current;
    const data = new FormData(form);
    setQuoteBusy(true);
    setQuote(null);
    try {
      const result = await post("/quotes/preview", {
        minutes: Number(data.get("minutes")),
        skill: Number(data.get("skill")),
        mental: Number(data.get("mental")),
        physical: Number(data.get("physical")),
      });
      if (sequence === previewSequence.current) {
        setQuote(result);
        setQuoteError("");
      }
    } catch (reason) {
      if (sequence === previewSequence.current)
        setQuoteError(
          reason instanceof Error
            ? reason.message
            : p("couldNotCalculateThePriceTryAgain"),
        );
    } finally {
      if (sequence === previewSequence.current) setQuoteBusy(false);
    }
  }

  useEffect(() => {
    if (formRef.current) void preview(formRef.current);
    return () => {
      previewSequence.current++;
    };
  }, []);
  useEffect(() => {
    const field = formRef.current?.querySelector<HTMLElement>(
      `[data-step="${step}"] input, [data-step="${step}"] select`,
    );
    field?.focus({ preventScroll: true });
  }, [step]);

  function validateStep(index: number) {
    const fields = formRef.current?.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >(
      `[data-step="${index}"] input, [data-step="${index}"] select, [data-step="${index}"] textarea`,
    );
    for (const field of fields || []) {
      if (!field.checkValidity()) {
        if (index !== step) {
          setStep(index);
          requestAnimationFrame(() => field.reportValidity());
        } else field.reportValidity();
        return false;
      }
    }
    return true;
  }

  function advance() {
    if (!validateStep(step)) return;
    if (step === 1 && (!quote || quoteBusy)) {
      setQuoteError(p("quoteRequired"));
      return;
    }
    setStep((current) => Math.min(current + 1, 2));
  }

  return (
    <Modal title={p("whatCanYouHelpWith")} close={close}>
      {submission.success ? (
        <div className="wizard-complete">
          <Mascot pose="celebrate" />
          <h3>{p("wizardDone")}</h3>
          <Success>{submission.success}</Success>
          <button className="button primary" onClick={close}>
            {p("wizardClose")}
            <ArrowUpRight size={18} />
          </button>
        </div>
      ) : (
        <form
          className="offer-wizard"
          ref={formRef}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (step < 2) {
              advance();
              return;
            }
            if (![0, 1, 2].every(validateStep) || !formRef.current) return;
            if (!quote || quoteBusy) {
              setStep(1);
              setQuoteError(p("quoteRequired"));
              return;
            }
            const body = Object.fromEntries(
              new FormData(formRef.current).entries(),
            );
            void submission.run(async () => {
              await post("/offers", {
                ...body,
                minutes: Number(body.minutes),
                skill: Number(body.skill),
                mental: Number(body.mental),
                physical: Number(body.physical),
                founder_backed: body.founder_backed === "on",
              });
              saved();
              submission.setSuccess(p("yourOfferIsUnderReviewItWill"));
            });
          }}
          onChange={(event) => {
            const field = event.target as unknown as HTMLInputElement;
            if (["minutes", "skill", "mental", "physical"].includes(field.name))
              void preview(event.currentTarget);
            if (["minutes", "description"].includes(field.name))
              setProposal(null);
            if (field.name === "title") setOfferTitle(field.value);
          }}
        >
          <div
            className="wizard-steps"
            aria-label={p("wizardProgress", { step: step + 1 })}
          >
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={index <= step ? "active" : ""}
                aria-current={index === step ? "step" : undefined}
              >
                {index < step ? <Check size={15} /> : index + 1}
              </span>
            ))}
            <small className="wizard-progress" aria-live="polite">
              {p("wizardProgress", { step: step + 1 })}
            </small>
          </div>
          <div className="wizard-intro">
            <div>
              <h3>{headings[step]}</h3>
              <p>{hints[step]}</p>
            </div>
            <div className="wizard-mascot">
              <Mascot
                pose={step === 0 ? "wave" : step === 1 ? "read" : "guide"}
              />
            </div>
          </div>
          <fieldset
            className="wizard-stage"
            data-step="0"
            hidden={step !== 0}
            aria-label={headings[0]}
          >
            <Field label={p("nameYourOffer")}>
              <input
                name="title"
                required
                minLength={4}
                maxLength={160}
                defaultValue={draft?.title}
                placeholder={p("forExampleReviewYourCvTogether")}
              />
            </Field>
            <Field label={p("whatWillTheyLeaveWith")}>
              <textarea
                name="description"
                required
                minLength={20}
                maxLength={5000}
                defaultValue={draft?.description}
                rows={4}
                placeholder={p("describeTheResultWhatIsIncludedAnd")}
              />
            </Field>
            <Field label={p("category")}>
              <select
                name="category"
                required
                defaultValue={draft?.category || ""}
              >
                <option value="" disabled>
                  {p("chooseOne")}
                </option>
                {config?.categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
          </fieldset>
          <fieldset
            className="wizard-stage"
            data-step="1"
            hidden={step !== 1}
            aria-label={headings[1]}
          >
            <Field label={p("durationInMinutes")}>
              <input
                name="minutes"
                type="number"
                min={15}
                max={480}
                step={15}
                defaultValue={draft?.minutes ?? 60}
                required
              />
            </Field>
            <ScoreFields values={draft} />
            <button
              type="button"
              className="button outline"
              disabled={quoteAgent.busy}
              onClick={() =>
                quoteAgent.run(async () => {
                  if (!formRef.current) return;
                  const data = new FormData(formRef.current);
                  const result = await post("/agent/quote", {
                    description: data.get("description"),
                    minutes: Number(data.get("minutes")),
                  });
                  if (!formRef.current) return;
                  const current = new FormData(formRef.current);
                  if (
                    current.get("description") === data.get("description") &&
                    current.get("minutes") === data.get("minutes")
                  )
                    setProposal(result);
                })
              }
            >
              <Sparkles size={16} />
              {quoteAgent.busy
                ? p("readingYourTask")
                : p("helpMeEstimateTheEffort")}
            </button>
            <ErrorNotice message={quoteAgent.error} />
            {proposal && (
              <div className="quote-proposal">
                <p>
                  {p("aiSuggestionSkill")} {proposal.skill}
                  {p("mentalEffort2")} {proposal.mental}
                  {p("physicalEffort2")} {proposal.physical}.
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
                  {p("useTheseEstimates")}
                  <Check size={16} />
                </button>
              </div>
            )}
            <p className="field-hint">
              {p("theseScoresDescribeThisTaskAModerator")}
            </p>
            <div
              className="quote-receipt"
              aria-live="polite"
              aria-busy={quoteBusy}
            >
              <div>
                <span>{p("yourSessionsValue")}</span>
                <strong>{quote ? `${fh(quote.price_fh)} FH` : "—"}</strong>
              </div>
              {quote && (
                <p>
                  {fh(quote.rate_fh)} {p("fhPerHourRule")} {quote.rule_version}
                </p>
              )}
            </div>
            <ErrorNotice
              message={quoteError}
              retry={() => {
                if (formRef.current) void preview(formRef.current);
              }}
            />
          </fieldset>
          <fieldset
            className="wizard-stage"
            data-step="2"
            hidden={step !== 2}
            aria-label={headings[2]}
          >
            <div className="form-grid">
              <Field label={p("howWillYouMeet")}>
                <select
                  name="mode"
                  value={meetingMode}
                  onChange={(event) => setMeetingMode(event.target.value)}
                >
                  <option value="online">{p("online")}</option>
                  <option value="public">{p("inAPublicPlace")}</option>
                </select>
              </Field>
              <Field label={p("city")}>
                <input
                  name="city"
                  maxLength={100}
                  defaultValue={draft?.city || user.city}
                  required={meetingMode === "public"}
                />
              </Field>
            </div>
            <Field label={p("whenAreYouAvailable")}>
              <input
                name="availability"
                defaultValue={draft?.availability}
                required
                maxLength={500}
                placeholder={p("daysTimesAndTimeZone")}
              />
            </Field>
            <Field
              label={p("showYourWork")}
              hint={p("aLinkHelpsAModeratorCheckYour")}
            >
              <input
                name="evidence_url"
                defaultValue={draft?.evidence_url}
                type="url"
                maxLength={2000}
                placeholder={p("linkToWorkOrPortfolio")}
              />
            </Field>
            {user.role === "founder" && (
              <label className="checkbox-label">
                <input name="founder_backed" type="checkbox" />
                {p("pledgeOneSessionToBackTheCommunity")}
              </label>
            )}
            <div className="wizard-summary">
              <div>
                <small>{p("wizardSummary")}</small>
                <strong>{offerTitle}</strong>
              </div>
              <span>{quote ? `${fh(quote.price_fh)} FH` : "—"}</span>
            </div>
          </fieldset>
          <ErrorNotice message={submission.error} />
          <div className="wizard-actions">
            {step > 0 && (
              <button
                type="button"
                className="button outline"
                disabled={submission.busy}
                onClick={() => setStep((current) => current - 1)}
              >
                {p("wizardBack")}
              </button>
            )}
            {step < 2 ? (
              <button
                type="submit"
                className="button primary"
                disabled={step === 1 && quoteBusy}
              >
                {p("wizardNext")}
                <ChevronRight size={18} />
              </button>
            ) : (
              <Submit busy={submission.busy}>
                {p("sendForReview")}
                <ArrowUpRight size={18} />
              </Submit>
            )}
          </div>
        </form>
      )}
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
  useLocale();
  const submission = useSubmission();
  const bookingRequest = useRef(requestId());
  return (
    <Modal title={offer.title} close={close}>
      <div className="detail-provider">
        <span className="avatar">{offer.provider_name?.slice(0, 1)}</span>
        <div>
          <strong>{offer.provider_name}</strong>
          <p>{offer.mode === "online" ? p("online") : offer.city}</p>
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
        <p className="notice">{p("founderPledgeThisExchangeBacksTheFund")}</p>
      )}
      {!!offer.review_count && (
        <p className="field-hint">
          {p("rating") + " "}
          {offer.rating}
          {" " + p("outOf5Reviews") + " "}
          {offer.review_count}
        </p>
      )}
      <div className="detail-meta">
        <span>
          <Clock3 size={17} />
          {offer.minutes}
          {" " + p("minutes")}
        </span>
        <span>
          <CalendarDays size={17} />
          {offer.availability}
        </span>
      </div>
      <details className="quote-details">
        <summary>{p("howThePriceIsCalculated")}</summary>
        <p>
          {p("skill") + " "}
          {offer.skill}
          {" " + p("mentalEffort3") + " "}
          {offer.mental}
          {" " + p("physicalEffort3") + " "}
          {offer.physical}
        </p>
        <p>{p("hours1025Skill025")}</p>
      </details>
      {offer.evidence_url && (
        <a
          className="action-link"
          href={offer.evidence_url}
          target="_blank"
          rel="noreferrer"
        >
          {p("showYourWork")}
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
            submission.setSuccess(p("requestSentYourHoursAreHeldUntil"));
          })}
        >
          <Field label={p("suggestATime")}>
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
            {p("available") + " "}
            {fh(user.available_fh)}
            {" " + p("fhThisBookingWillHold") + " "} {fh(offer.price_fh)} FH.
          </p>
          <ErrorNotice message={submission.error} />
          {submission.success ? (
            <Success>{submission.success}</Success>
          ) : (
            <Submit busy={submission.busy}>{p("requestAnExchange")}</Submit>
          )}
        </form>
      ) : (
        <p className="notice">{p("thisIsYourOffer")}</p>
      )}
    </Modal>
  );
}
export function BookingsPage({ user, refreshUser }: PageProps) {
  useLocale();
  const resource = useResource<Booking[]>("/bookings", []);
  const [selected, setSelected] = useState<string | null>(null),
    [filter, setFilter] = useState("active");
  const terminal = ["completed", "cancelled", "resolved"];
  const shown = resource.data.filter(
    (item) => filter === "all" || !terminal.includes(item.status),
  );
  return (
    <>
      <PageHeading title={p("yourExchanges")}>
        {p("plansMessagesAndProgressAllHere")}
      </PageHeading>
      <div className="category-tabs">
        <button
          className={filter === "active" ? "selected" : ""}
          onClick={() => setFilter("active")}
        >
          {p("active")}
        </button>
        <button
          className={filter === "all" ? "selected" : ""}
          onClick={() => setFilter("all")}
        >
          {p("allExchanges")}
        </button>
      </div>
      <ErrorNotice message={resource.error} retry={resource.reload} />
      {resource.loading ? (
        <Loading />
      ) : shown.length === 0 ? (
        <Empty
          icon={<HandHeart size={34} />}
          title={p("yourFirstExchangeStartsHere")}
        >
          {p("findASkillInTheCommunityOr")}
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
  useLocale();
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
      submission.setSuccess(p("changesSaved"));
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
    <Modal title={booking?.title || p("exchange")} close={close}>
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
                    {p("acceptExchange")}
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
                      ? p("startConfirmed")
                      : p("confirmTheStart")}
                  </button>
                )}
                {["in_progress", "awaiting_confirmation"].includes(
                  booking.status,
                ) && (
                  <>
                    <p className="field-hint">
                      {p("fhTransfersOnlyAfterBothPeopleConfirm")}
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
                        ? p("waitingForTheOtherPerson")
                        : p("confirmCompletion")}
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
                    <summary>{p("cancelOrReportAProblem")}</summary>
                    <Field label={p("whatHappened")}>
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
                          {p("cancelExchange")}
                        </button>
                      )}
                      <button
                        disabled={submission.busy || reason.trim().length < 10}
                        className="button danger"
                        onClick={() => action("dispute")}
                      >
                        {p("openADispute")}
                      </button>
                      {booking.status === "confirmed" && (
                        <button
                          disabled={
                            submission.busy || reason.trim().length < 10
                          }
                          className="button outline"
                          onClick={() => action("no_show")}
                        >
                          {p("reportANoShow")}
                        </button>
                      )}
                    </div>
                    <p className="field-hint">
                      {p("reportANoShow15MinutesAfter")}
                    </p>
                  </details>
                )}
              </div>
              <ErrorNotice message={submission.error} />
              {submission.success && <Success>{submission.success}</Success>}
              <section className="booking-chat">
                <h3>
                  <MessageCircle size={19} />
                  {p("conversation")}
                </h3>
                <div className="messages">
                  {booking.messages?.length ? (
                    booking.messages.map((item: any) => (
                      <div
                        key={item.id}
                        className={`message ${item.sender_id === user.id ? "own" : ""}`}
                      >
                        <span>{item.sender_name || p("participant")}</span>
                        <p>{item.text}</p>
                        <time>{date(item.created_at)}</time>
                      </div>
                    ))
                  ) : (
                    <p className="field-hint">
                      {p("agreeOnTheDetailsHereMessagesStay")}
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
                    placeholder={p("writeAMessage")}
                    aria-label={p("message")}
                  />
                  <button
                    className="button primary icon-only"
                    disabled={message.busy || !messageText.trim()}
                    aria-label={p("sendMessage")}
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
                      review.setSuccess(p("reviewSavedThankYou"));
                    })}
                  >
                    <h3>{p("howDidItGo")}</h3>
                    <p className="field-hint">
                      {p("reviewsBecomeVisibleAfterBothPeopleRespond")}
                    </p>
                    <Field label={p("rating")}>
                      <select name="rating" defaultValue="5">
                        {[5, 4, 3, 2, 1].map((value) => (
                          <option key={value} value={value}>
                            {value}
                            {" " + p("outOf5")}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={p("review")}>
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
                      <Submit busy={review.busy}>{p("leaveAReview")}</Submit>
                    )}
                  </form>
                )}
              {booking.reviews?.map((item) => (
                <div className="notice" key={item.id}>
                  <div>
                    <strong>
                      {item.rating}
                      {" " + p("outOf5")}
                    </strong>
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
                  <summary>{p("exchangeTimeline")}</summary>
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
  useLocale();
  const resource = useResource<any>("/wallet", null);
  return (
    <>
      <PageHeading title={p("yourTimeCarriedForward")}>
        {p("hoursYouEarnedByHelpingSomeone")}
      </PageHeading>
      <ErrorNotice message={resource.error} retry={resource.reload} />
      {resource.loading ? (
        <Loading />
      ) : (
        resource.data && (
          <>
            <div className="wallet-hero">
              <div>
                <span>{p("availableToExchange")}</span>
                <h2>
                  {fh(resource.data.available_fh)}
                  <small>FH</small>
                </h2>
                <button
                  className="button light"
                  onClick={() => navigate("explore")}
                >
                  {p("findHelp")}
                  <ArrowUpRight size={17} />
                </button>
              </div>
              <div className="wallet-reserve">
                <Clock3 size={26} />
                <strong>{fh(resource.data.held_fh)} FH</strong>
                <span>{p("heldInExchanges")}</span>
              </div>
              <div className="wallet-watermark" aria-hidden="true">
                <Mascot pose="celebrate" />
              </div>
            </div>
            <div className="section-heading">
              <h2>{p("yourHoursAccountedFor")}</h2>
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
                          p("fhTransaction")}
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
                title={p("yourFirstContributionIsAhead")}
                action={
                  <button
                    className="button primary"
                    onClick={() => navigate("community")}
                  >
                    {p("findATask")}
                  </button>
                }
              >
                {p("earnedHoursAppearHereAfterYourHelp")}
              </Empty>
            )}
          </>
        )
      )}
    </>
  );
}
export function CommunityPage({ user, refreshUser }: PageProps) {
  useLocale();
  const resource = useResource<any[]>("/community/tasks", []),
    submission = useSubmission();
  const [selected, setSelected] = useState<any>(null);
  const [page, setPage] = useState(1);
  const listRef = useRef<HTMLDivElement>(null);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(resource.data.length / CATALOG_PAGE_SIZE)));
  const shownTasks = resource.data.slice((currentPage - 1) * CATALOG_PAGE_SIZE, currentPage * CATALOG_PAGE_SIZE);
  useEffect(() => {
    const id = new URLSearchParams(location.hash.split("?")[1]).get("task");
    const index = resource.data.findIndex((task) => task.id === id);
    if (index >= 0) setPage(Math.floor(index / CATALOG_PAGE_SIZE) + 1);
  }, [resource.data]);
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
  }, [resource.data, resource.loading, currentPage]);
  return (
    <>
      <PageHeading title={p("aLittleHelpYourFirstHours")}>
        {p("helpTheCommunityEarnYourFirstForward")}
      </PageHeading>
      <div className="community-intro">
        <Mascot pose="guide" />
        <p>{p("theCommunityFundPaysAfterTwoFounders")}</p>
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
          title={p("newTasksWillAppearHere")}
        >
          {p("foundersPublishRealTasksForTheCommunity")}
        </Empty>
      ) : (
        <div className="tasks-list" ref={listRef}>
          {shownTasks.map((task) => (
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
                    {p("submitYourResultBy") + " "}
                    {date(task.due_at)}
                    {" " + p("unsubmittedTasksThenReturnToTheCommunity")}
                  </p>
                )}
                <span className="field-hint">
                  {task.minutes}
                  {" " + p("minutes") + " "}
                  {task.approval_count !== undefined
                    ? p("approvalCount", { count: task.approval_count })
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
                    {p("takeThisTask")}
                  </button>
                )}
                {task.claimant_id === user.id && task.status === "claimed" && (
                  <button
                    className="button primary"
                    onClick={() => setSelected(task)}
                  >
                    {p("submitYourResult")}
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
                    {p("returnTaskToTheCommunity")}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {!resource.loading && resource.data.length > 0 && <CataloguePagination page={currentPage} count={resource.data.length} onChange={(next) => { setPage(next); listRef.current?.scrollIntoView({ block: "start", behavior: "instant" }); }} />}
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
  useLocale();
  const form = useSubmission();
  return (
    <Modal title={p("yourTaskResult")} close={close}>
      <h3>{task.title}</h3>
      <form
        onSubmit={form.submit(async (data) => {
          await post(`/community/tasks/${task.id}/submit`, {
            evidence: data.get("evidence"),
          });
          await saved();
          form.setSuccess(p("yourResultIsUnderReview"));
        })}
      >
        <Field
          label={p("whatDidYouComplete")}
          hint={p("describeTheResultAndAddALink")}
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
          <Submit busy={form.busy}>{p("sendResult")}</Submit>
        )}
      </form>
    </Modal>
  );
}
export function ProfilePage({ user, refreshUser, navigate }: PageProps) {
  useLocale();
  const form = useSubmission();
  return (
    <>
      <PageHeading title={p("yourProfile")}>
        {p("letPeopleKnowWhatToComeTo")}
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
            form.setSuccess(p("profileUpdated"));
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
          <Field label={p("name")}>
            <input
              name="name"
              defaultValue={user.name}
              required
              minLength={2}
              maxLength={100}
            />
          </Field>
          <Field label={p("city")}>
            <input name="city" defaultValue={user.city || ""} maxLength={100} />
          </Field>
          <Field label={p("whatCanYouHelpWith2")}>
            <textarea
              name="skills"
              defaultValue={user.skills || ""}
              rows={3}
              maxLength={2000}
              placeholder={p("specificSkillsAndYourExperience")}
            />
          </Field>
          <Field label={p("aboutYou")}>
            <textarea
              name="bio"
              defaultValue={user.bio || ""}
              rows={3}
              maxLength={2000}
            />
          </Field>
          <ErrorNotice message={form.error} />
          {form.success && <Success>{form.success}</Success>}
          <Submit busy={form.busy}>{p("saveProfile")}</Submit>
        </form>
        <aside className="profile-safety">
          <Mascot pose="guide" />
          <h3>{p("meetSafely")}</h3>
          <p>{p("agreeOnTheResultAndMeetingPlace")}</p>
          <p>{p("keepAgreementsInTheExchangeChatOpen")}</p>
          <p>{p("keepPersonalContactDetailsPasswordsAndBanking")}</p>
          <button
            className="button outline"
            onClick={() => navigate("community")}
          >
            {p("communityTasks")}
          </button>
          {["founder", "moderator"].includes(user.role) && (
            <button
              className="button outline"
              onClick={() => navigate("moderation")}
            >
              {p("openModeration")}
            </button>
          )}
          <ProfileControls />
        </aside>
      </div>
    </>
  );
}
export function ModerationPage({ user }: PageProps) {
  useLocale();
  const resource = useResource<any>("/moderation", null);
  const [tab, setTab] = useState("offers"),
    [create, setCreate] = useState(false),
    [selected, setSelected] = useState<{
      type: string;
      item: any;
    } | null>(null);
  const submission = useSubmission();
  if (!["founder", "moderator"].includes(user.role))
    return (
      <Empty icon={<ShieldCheck size={34} />} title={p("moderatorAccess")}>
        {p("thisAreaIsForAuthorisedCommunityMembers")}
      </Empty>
    );
  return (
    <>
      <PageHeading
        title={p("moderation")}
        action={
          user.role === "founder" ? (
            <button className="button primary" onClick={() => setCreate(true)}>
              <Plus size={17} />
              {p("createTask")}
            </button>
          ) : undefined
        }
      >
        {p("checkTheTermsMakeDecisionsFromEvidence")}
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
                  <span>{p("fundObligations")}</span>
                  <strong>{fh(resource.data.fund.debt_fh)} FH</strong>
                </div>
                <div>
                  <span>{p("heldInReserve")}</span>
                  <strong>{fh(resource.data.fund.reserved_fh)} FH</strong>
                </div>
                <div>
                  <span>{p("availableForTasks")}</span>
                  <strong>{fh(resource.data.fund.available_fh)} FH</strong>
                </div>
              </div>
            )}
            {resource.data.fund && (
              <p className="fund-explanation">
                {p("backedByRealServices") + " "}{" "}
                {fh(resource.data.fund.backing_fh)}
                {" " + p("fhFundLimit") + " "} {fh(resource.data.fund.limit_fh)}
                {" " + p("fhToOpenTasksAFounderPledges")}
              </p>
            )}
            <div className="category-tabs">
              {[
                { id: "offers", label: p("offers") },
                { id: "disputes", label: p("disputes") },
                { id: "appeals", label: p("appeals") },
                { id: "tasks", label: p("fundTasks") },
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
              <Empty icon={<FileCheck2 size={32} />} title={p("allCaughtUp")}>
                {p("newRequestsWillAppearHere")}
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
                      {p("review2")}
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
  useLocale();
  const form = useSubmission();
  return (
    <Modal title={p("communityTask")} close={close}>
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
          form.setSuccess(p("taskPublished"));
        })}
      >
        <Field label={p("title")}>
          <input name="title" required minLength={5} maxLength={140} />
        </Field>
        <Field label={p("resultAndAcceptanceCriteria")}>
          <textarea
            name="description"
            required
            minLength={20}
            maxLength={3000}
          />
        </Field>
        <Field label={p("durationInMinutes")}>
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
          <Submit busy={form.busy}>{p("publishTask")}</Submit>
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
  selection: {
    type: string;
    item: any;
  };
  close: () => void;
  saved: () => Promise<void>;
  user: User;
}) {
  useLocale();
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
    <Modal title={item.title || booking.title || p("review3")} close={close}>
      <p className="detail-description">{item.description || item.reason}</p>
      {type === "offers" && (
        <>
          <p className="field-hint">
            {p("skill") + " "}
            {item.skill}
            {" " + p("mentalEffort3") + " "}
            {item.mental}
            {" " + p("physicalEffort3") + " "}
            {item.physical}
          </p>
          <p className="detail-description">
            {item.minutes}
            {" " + p("minutes2") + " "}
            {fh(item.price_fh)} FH
            {item.founder_backed ? p("backsTheFund") : ""}
          </p>
          {item.evidence_url && (
            <a
              className="action-link"
              href={item.evidence_url}
              target="_blank"
              rel="noreferrer"
            >
              {p("viewWorkSample")}
              <ArrowUpRight size={16} />
            </a>
          )}
        </>
      )}
      {type === "tasks" && (
        <>
          <div className="notice">
            {item.evidence || p("noResultSubmittedYet")}
          </div>
          <p className="field-hint">
            {p("approvals") + " "}
            {item.approval_count}
            {" " + p("copy2TwoDifferentFoundersMustApproveNeither") + " "}
            {ownApproval ? p("yourApprovalIsAlreadyCounted") : ""}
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
                    {p("evidence") + " "}{" "}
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
              <summary>{p("exchangeTimeline")}</summary>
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
          form.setSuccess(p("decisionSaved"));
        })}
      >
        {type === "offers" && (
          <Field label={p("decision")}>
            <select name="decision">
              <option value="approve">{p("approve")}</option>
              <option value="reject">{p("requestChanges")}</option>
            </select>
          </Field>
        )}
        {isDispute && (
          <Field
            label={p("finalAmountToTheProviderFh")}
            hint={p("settlementHint", { amount: fh(booking.price_fh) })}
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
          <Field label={p("reasonForThisDecision")}>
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
            {type === "tasks" ? p("approveResult") : p("saveDecision")}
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
