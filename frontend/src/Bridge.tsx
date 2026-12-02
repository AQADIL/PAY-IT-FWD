import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Flag,
  HandHeart,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Config, Offer, User } from "./api";
import { fh, post, statusName } from "./api";
import { useLocale } from "./i18n";
import { bt } from "./locales/bridge";
import { OfferForm } from "./pages";
import type { OfferDraft } from "./pages";
import {
  Empty,
  ErrorNotice,
  Field,
  Loading,
  Mascot,
  Modal,
  Success,
  useResource,
  useSubmission,
} from "./ui";
import "./bridge.css";

type Task = {
  id: string;
  title: string;
  description: string;
  minutes: number;
  price_fh: string;
  status: string;
};
type BridgeData = {
  wallet: { available_fh: string; held_fh: string };
  fund: {
    backing_fh: string;
    debt_fh: string;
    reserved_fh: string;
    limit_fh: string;
    available_fh: string;
    healthy: boolean;
  };
  offers: Offer[];
  offers_truncated: boolean;
  target: Offer | null;
  gap_fh: string;
  plan: {
    status:
      "choose_target" | "ready" | "earn_first" | "shortfall" | "fund_review";
    tasks: Task[];
    earned_fh: string;
    total_minutes: number;
    remaining_gap_fh: string;
    covered: boolean;
    excess_fh: string;
    search_complete: boolean;
  };
  tasks: Task[];
  active_task: Task | null;
  can_claim_now: boolean;
  launch: {
    code:
      | "pledges_needed"
      | "tasks_needed"
      | "tasks_available"
      | "earning_in_progress"
      | "fund_review";
    message: string;
  };
  conditions: string[];
};
type Contribution = {
  draft: Required<OfferDraft> | null;
  quote: { price_fh: string; rate_fh: string; rule_version: string } | null;
  boundaries: string[];
  clarifying_question: string | null;
};
type Props = {
  user: User;
  config: Config | null;
  navigate: (route: any) => void;
  refreshUser: () => Promise<void>;
};
const readTarget = () =>
  new URLSearchParams(location.hash.split("?")[1]).get("offer") || "";

export default function Bridge({ user, config, navigate, refreshUser }: Props) {
  useLocale();
  const reduced = useReducedMotion();
  const [offerId, setOfferId] = useState(readTarget);
  const [choosing, setChoosing] = useState(false);
  const [reviewDraft, setReviewDraft] = useState<OfferDraft | null>(null);
  const [published, setPublished] = useState(false);
  const resource = useResource<BridgeData | null>(
    `/bridge${offerId ? `?offer_id=${encodeURIComponent(offerId)}` : ""}`,
    null,
  );
  const fundRef = useRef<HTMLDetailsElement>(null);
  const data = resource.error ? null : resource.data;
  useEffect(() => {
    if (
      data &&
      (data.wallet.available_fh !== user.available_fh ||
        data.wallet.held_fh !== user.held_fh)
    )
      void refreshUser();
  }, [data?.wallet.available_fh, data?.wallet.held_fh]);
  useEffect(() => {
    const update = () => setOfferId(readTarget());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  function chooseOffer(id: string) {
    setOfferId(id);
    history.replaceState(
      null,
      "",
      `#/bridge${id ? `?offer=${encodeURIComponent(id)}` : ""}`,
    );
    setChoosing(false);
  }
  function openFund() {
    if (!fundRef.current) return;
    fundRef.current.open = true;
    fundRef.current.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "center",
    });
  }
  function writeOffer(draft: OfferDraft = {}) {
    setPublished(false);
    setReviewDraft(draft);
  }
  const routeTitle =
    data?.plan.status === "ready"
      ? bt("ready")
      : data?.plan.status === "earn_first"
        ? bt("earn")
        : data?.plan.status === "shortfall"
          ? bt("shortfall")
          : data?.plan.status === "fund_review"
            ? bt("review")
            : bt("chooseFirst");
  const routeBody =
    data?.plan.status === "ready"
      ? bt("readyBody")
      : data?.plan.status === "earn_first"
        ? bt("earnBody")
        : data?.plan.status === "shortfall"
          ? bt("shortfallBody", { hours: fh(data.plan.remaining_gap_fh) })
          : data?.plan.status === "fund_review"
            ? bt("reviewBody")
            : bt("chooseFirstBody");

  return (
    <div className="bridge-page">
      <header className="bridge-heading">
        <h1>
          {bt("title")}
          <br />
          <span>{bt("titleEnd")}</span>
        </h1>
        <div>
          <p>{bt("intro")}</p>
          <span className="bridge-unit">
            <Clock3 size={16} />
            {bt("notMoney")}
          </span>
        </div>
      </header>
      <ErrorNotice message={resource.error} retry={resource.reload} />
      {resource.error && offerId && (
        <button className="text-button" onClick={() => chooseOffer("")}>
          {bt("change")}
          <ArrowRight size={16} />
        </button>
      )}
      {!data && resource.loading ? (
        <Loading />
      ) : (
        data && (
          <>
            <section
              className={`bridge-canvas ${data.plan.status === "ready" ? "bridge-is-ready" : ""}`}
              aria-busy={resource.loading}
            >
              <div className="bridge-canvas-top">
                <span>{bt("yourSide")}</span>
                <button
                  className="text-button"
                  onClick={resource.reload}
                  disabled={resource.loading}
                  aria-label={bt("refresh")}
                >
                  <RefreshCw
                    size={16}
                    className={resource.loading ? "spin" : ""}
                  />
                  <span>{bt("refresh")}</span>
                </button>
              </div>
              <div
                className="bridge-map"
                role="group"
                aria-label={
                  data.target
                    ? bt("bridgeLabel", {
                        balance: fh(data.wallet.available_fh),
                        cost: fh(data.target.price_fh),
                        gap: fh(data.gap_fh),
                      })
                    : bt("chooseFirst")
                }
              >
                <svg
                  className="bridge-geometry"
                  viewBox="0 0 1000 300"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="bridge-ghost-path"
                    d="M60 235 C160 235 200 90 350 90 H650 C800 90 840 235 940 235"
                  />
                  <path
                    className="bridge-pier"
                    d="M210 180V290M350 90V290M650 90V290M790 180V290"
                  />
                  <motion.path
                    key={`${data.target?.id || "empty"}-${data.plan.status}`}
                    className={`bridge-live-path ${data.plan.covered ? "complete" : ""}`}
                    d="M60 235 C160 235 200 90 350 90 H650 C800 90 840 235 940 235"
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{
                      pathLength:
                        data.plan.status === "ready"
                          ? 1
                          : data.plan.status === "earn_first"
                            ? 0.85
                            : data.target
                              ? 0.38
                              : 0.14,
                    }}
                    transition={{
                      duration: reduced ? 0 : 1.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                  <path className="bridge-ground" d="M40 290H960" />
                </svg>
                <div className="bridge-origin">
                  <span>{bt("yourHours")}</span>
                  <strong>
                    {fh(data.wallet.available_fh)}
                    <small>FH</small>
                  </strong>
                  {Number(data.wallet.held_fh) > 0 && (
                    <p>{bt("held", { hours: fh(data.wallet.held_fh) })}</p>
                  )}
                  <div className="bridge-origin-notch" />
                </div>
                <div className="bridge-crossing">
                  <div className="bridge-guide">
                    <Mascot
                      pose={
                        data.plan.status === "ready" ? "celebrate" : "guide"
                      }
                    />
                  </div>
                  <div className="bridge-gap">
                    <span>{data.target ? bt("gap") : bt("routeGuide")}</span>
                    {data.target && (
                      <strong>
                        {fh(data.gap_fh)} <small>FH</small>
                      </strong>
                    )}
                  </div>
                </div>
                <button
                  className={`bridge-destination ${data.target ? "has-target" : ""}`}
                  onClick={() => setChoosing(true)}
                  disabled={resource.loading}
                  aria-label={data.target ? bt("change") : bt("choose")}
                >
                  <Flag size={22} />
                  <span className="bridge-target-label">
                    {bt("destination")}
                  </span>
                  {data.target ? (
                    <>
                      <strong>{data.target.title}</strong>
                      <span>
                        {bt("by", { name: data.target.provider_name })}
                      </span>
                      <div>
                        <b>{fh(data.target.price_fh)} FH</b>
                        <ArrowUpRight size={20} />
                      </div>
                    </>
                  ) : (
                    <>
                      <strong>{bt("choose")}</strong>
                      <ArrowUpRight size={26} />
                    </>
                  )}
                </button>
              </div>
              <button className="bridge-foundation" onClick={openFund}>
                <ShieldCheck size={17} />
                <span>
                  {bt("backing")}
                  <strong>{fh(data.fund.backing_fh)} FH</strong>
                </span>
                <ChevronRight size={18} />
              </button>
              {resource.loading && (
                <div className="bridge-updating" role="status">
                  <LoaderCircle className="spin" size={16} />
                  {bt("loading")}
                </div>
              )}
            </section>

            <section
              className="bridge-route"
              aria-live="polite"
              aria-busy={resource.loading}
            >
              <div className="bridge-route-heading">
                <div>
                  <h2>{routeTitle}</h2>
                  <p>{routeBody}</p>
                </div>
                {data.target && (
                  <div className="bridge-cost">
                    <span>{bt("targetCost")}</span>
                    <strong>{fh(data.target.price_fh)} FH</strong>
                  </div>
                )}
              </div>
              {data.plan.status === "ready" && data.target && (
                <button
                  className="button primary"
                  disabled={resource.loading}
                  onClick={() => navigate(`explore?offer=${data.target!.id}`)}
                >
                  {bt("openTarget")}
                  <ArrowUpRight size={18} />
                </button>
              )}
              {data.active_task && data.plan.status !== "ready" && (
                <div className="bridge-active-task">
                  <Clock3 size={24} />
                  <div>
                    <strong>{bt("activeTask")}</strong>
                    <p>{bt("activeTaskBody")}</p>
                    <span>
                      {data.active_task.title} ·{" "}
                      {statusName[data.active_task.status]}
                    </span>
                  </div>
                  <button
                    className="button outline"
                    onClick={() =>
                      navigate(`community?task=${data.active_task!.id}`)
                    }
                  >
                    {bt("continueTask")}
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
              {data.plan.tasks.length > 0 && (
                <>
                  <div className="bridge-route-meta">
                    <span>
                      <HandHeart size={17} />
                      {data.plan.tasks.length === 1
                        ? bt("task")
                        : bt("tasks", { count: data.plan.tasks.length })}
                    </span>
                    <span>
                      <Clock3 size={17} />
                      {bt("routeTime")}:{" "}
                      {bt("minutes", { count: data.plan.total_minutes })}
                    </span>
                    <span>
                      {bt("routeEarn")}:{" "}
                      <strong>+{fh(data.plan.earned_fh)} FH</strong>
                    </span>
                  </div>
                  <ol
                    className="bridge-task-route"
                    aria-label={bt("taskRoute")}
                  >
                    {data.plan.tasks.map((task, index) => (
                      <li key={task.id}>
                        <span className="bridge-step-number">{index + 1}</span>
                        <div className="bridge-task-copy">
                          <h3>{task.title}</h3>
                          <p>{task.description}</p>
                          <small>
                            {bt("minutes", { count: task.minutes })}
                          </small>
                        </div>
                        <div className="bridge-task-value">
                          <strong>
                            +{fh(task.price_fh)} <small>FH</small>
                          </strong>
                          <button
                            className="text-button"
                            disabled={resource.loading}
                            onClick={() =>
                              navigate(`community?task=${task.id}`)
                            }
                          >
                            {bt("viewTask")}
                            <ArrowUpRight size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                  <p className="bridge-route-note">
                    <ShieldCheck size={16} />
                    {bt("oneAtATime")}
                  </p>
                  {!data.plan.search_complete && (
                    <p className="field-hint">{bt("partialSearch")}</p>
                  )}
                  {data.can_claim_now && (
                    <button
                      className="button primary"
                      disabled={resource.loading}
                      onClick={() =>
                        navigate(`community?task=${data.plan.tasks[0].id}`)
                      }
                    >
                      {bt("openFirst")}
                      <ArrowRight size={18} />
                    </button>
                  )}
                </>
              )}
              {!data.target && (
                <button
                  className="button primary"
                  onClick={() => setChoosing(true)}
                >
                  {bt("choose")}
                  <ArrowUpRight size={18} />
                </button>
              )}
              {data.target && (
                <p className="bridge-availability-note">
                  {bt("noReservation")}
                </p>
              )}
            </section>

            {(data.launch.code === "pledges_needed" ||
              data.launch.code === "tasks_needed" ||
              data.launch.code === "fund_review") && (
              <section className="bridge-launch">
                <div className="bridge-launch-title">
                  <Mascot pose="read" />
                  <div>
                    <h2>
                      {data.launch.code === "pledges_needed"
                        ? bt("firstFoundations")
                        : data.launch.code === "tasks_needed"
                          ? bt("taskFoundations")
                          : bt("fundNeedsReview")}
                    </h2>
                    <p>{data.launch.message}</p>
                  </div>
                </div>
                <ol
                  className="bridge-foundation-steps"
                  aria-label={bt("launchTitle")}
                >
                  <li>
                    <span>1</span>
                    {bt("founderStep")}
                  </li>
                  <li>
                    <span>2</span>
                    {bt("taskStep")}
                  </li>
                  <li>
                    <span>3</span>
                    {bt("approveStep")}
                  </li>
                </ol>
                <div className="bridge-launch-actions">
                  <button
                    className="button outline"
                    onClick={() => writeOffer()}
                  >
                    {bt("offerSession")}
                    <ArrowUpRight size={17} />
                  </button>
                  {["founder", "moderator"].includes(user.role) && (
                    <button
                      className="text-button"
                      onClick={() => navigate("moderation")}
                    >
                      {bt("moderation")}
                      <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              </section>
            )}
            <ContributionComposer
              user={user}
              published={published}
              onDraft={writeOffer}
              onGenerated={() => setPublished(false)}
            />
            {published && <Success>{bt("saved")}</Success>}
            <details className="bridge-fund" ref={fundRef}>
              <summary>
                <ShieldCheck size={22} />
                <span>{bt("fundTitle")}</span>
                <span className="bridge-fund-toggle">+</span>
              </summary>
              <div className="bridge-fund-body">
                <p>{bt("fundHint")}</p>
                <dl>
                  <div>
                    <dt>{bt("backing")}</dt>
                    <dd>{fh(data.fund.backing_fh)} FH</dd>
                  </div>
                  <div>
                    <dt>{bt("obligations")}</dt>
                    <dd>{fh(data.fund.debt_fh)} FH</dd>
                  </div>
                  <div>
                    <dt>{bt("reserved")}</dt>
                    <dd>{fh(data.fund.reserved_fh)} FH</dd>
                  </div>
                  <div>
                    <dt>{bt("headroom")}</dt>
                    <dd>{fh(data.fund.available_fh)} FH</dd>
                  </div>
                </dl>
                {data.conditions.length > 0 && (
                  <ul>
                    {data.conditions.map((condition, index) => (
                      <li key={index}>{condition}</li>
                    ))}
                  </ul>
                )}
                <button
                  className="text-button"
                  onClick={() => navigate("community")}
                >
                  {bt("communityTasks")}
                  <ArrowRight size={17} />
                </button>
              </div>
            </details>
          </>
        )
      )}
      {choosing && data && (
        <DestinationPicker
          offers={data.offers}
          selected={offerId}
          limited={data.offers_truncated}
          explore={() => navigate("explore")}
          close={() => setChoosing(false)}
          choose={chooseOffer}
          writeOffer={() => {
            setChoosing(false);
            writeOffer();
          }}
        />
      )}
      {reviewDraft !== null && (
        <OfferForm
          user={user}
          config={config}
          draft={reviewDraft}
          close={() => setReviewDraft(null)}
          saved={() => {
            setPublished(true);
            void resource.reload();
            void refreshUser();
          }}
        />
      )}
    </div>
  );
}

function DestinationPicker({
  offers,
  selected,
  close,
  choose,
  writeOffer,
  limited,
  explore,
}: {
  offers: Offer[];
  selected: string;
  close: () => void;
  choose: (id: string) => void;
  writeOffer: () => void;
  limited: boolean;
  explore: () => void;
}) {
  useLocale();
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    searchRef.current?.focus();
  }, []);
  const matching = offers.filter((offer) =>
    `${offer.title} ${offer.description} ${offer.provider_name}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase()),
  );
  return (
    <Modal title={bt("choose")} close={close}>
      <div className="bridge-picker">
        <p>{bt("chooseHint")}</p>
        {limited && (
          <p className="bridge-catalog-limit">
            {bt("catalogLimited", { count: offers.length })}{" "}
            <button className="text-button" onClick={explore}>
              {bt("allOffers")}
              <ArrowUpRight size={16} />
            </button>
          </p>
        )}
        {offers.length > 0 && (
          <label className="bridge-search">
            <Search size={19} />
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={bt("search")}
              aria-label={bt("search")}
            />
          </label>
        )}
        {offers.length === 0 ? (
          <Empty
            icon={<Flag size={26} />}
            title={bt("noOffers")}
            action={
              <button className="button primary" onClick={writeOffer}>
                {bt("offerSession")}
                <ArrowUpRight size={17} />
              </button>
            }
          >
            {bt("noOffersHint")}
          </Empty>
        ) : matching.length === 0 ? (
          <Empty
            icon={<Search size={26} />}
            title={bt("noMatches")}
            action={
              <button className="text-button" onClick={() => setSearch("")}>
                {bt("clearSearch")}
              </button>
            }
          >
            {bt("noMatchesHint")}
          </Empty>
        ) : (
          <div className="bridge-offer-list">
            {matching.map((offer) => (
              <button
                key={offer.id}
                className={`bridge-offer-option ${selected === offer.id ? "selected" : ""}`}
                aria-pressed={selected === offer.id}
                onClick={() => choose(offer.id)}
              >
                <span className="bridge-offer-avatar">
                  {offer.provider_name?.slice(0, 1)}
                </span>
                <span className="bridge-offer-copy">
                  <strong>{offer.title}</strong>
                  <span>
                    {bt("by", { name: offer.provider_name })} ·{" "}
                    {bt("minutes", { count: offer.minutes })}
                  </span>
                </span>
                <span className="bridge-offer-price">
                  {fh(offer.price_fh)} FH
                  {selected === offer.id ? (
                    <Check size={18} />
                  ) : (
                    <ChevronRight size={18} />
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

function ContributionComposer({
  user,
  published,
  onDraft,
  onGenerated,
}: {
  user: User;
  published: boolean;
  onDraft: (draft?: OfferDraft) => void;
  onGenerated: () => void;
}) {
  useLocale();
  const submission = useSubmission();
  const [result, setResult] = useState<Contribution | null>(null);
  const [clarification, setClarification] = useState("");
  return (
    <section className="bridge-contribution">
      <div className="bridge-contribution-heading">
        <div>
          <h2>{bt("contributionTitle")}</h2>
          <p>{bt("contributionBody")}</p>
        </div>
        <img src="/fwd-plan.webp" width="180" height="120" alt="" />
      </div>
      <div className="bridge-contribution-layout">
        <form
          onSubmit={submission.submit(async (form) => {
            const next = await post<Contribution>("/agent/offer-draft", {
              skills: form.get("skills"),
              minutes: Number(form.get("minutes")),
              ...(clarification.trim()
                ? { description: clarification.trim() }
                : {}),
            });
            onGenerated();
            setResult(next);
          })}
        >
          <Field label={bt("skills")}>
            <textarea
              name="skills"
              defaultValue={user.skills}
              minLength={8}
              maxLength={2000}
              required
              rows={4}
              placeholder={bt("skillsPlaceholder")}
              disabled={submission.busy}
            />
          </Field>
          <div className="bridge-contribution-actions">
            <Field label={bt("sessionTime")}>
              <select
                name="minutes"
                defaultValue="60"
                disabled={submission.busy}
              >
                {[15, 30, 45, 60, 90, 120].map((minutes) => (
                  <option key={minutes} value={minutes}>
                    {bt("minutes", { count: minutes })}
                  </option>
                ))}
              </select>
            </Field>
            <button
              type="submit"
              className="button primary"
              disabled={submission.busy}
            >
              {submission.busy ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}
              {submission.busy
                ? bt("thinking")
                : result
                  ? bt("refine")
                  : bt("findContribution")}
            </button>
          </div>
          {result?.clarifying_question && (
            <Field label={result.clarifying_question}>
              <textarea
                value={clarification}
                onChange={(event) => setClarification(event.target.value)}
                maxLength={3000}
                minLength={8}
                required
                rows={3}
                placeholder={bt("describeMore")}
                disabled={submission.busy}
              />
            </Field>
          )}
          <ErrorNotice message={submission.error} />
          <p className="bridge-ai-privacy">{bt("aiPrivacy")}</p>
        </form>
        <div
          className="bridge-draft-area"
          aria-live="polite"
          aria-busy={submission.busy}
        >
          {result ? (
            <div className="bridge-draft">
              <span className="bridge-draft-status">
                <Sparkles size={16} />
                {result.draft ? bt("draftReady") : bt("noDraft")}
              </span>
              {result.draft && (
                <>
                  <h3>{result.draft.title}</h3>
                  <p>{result.draft.description}</p>
                  {result.quote && (
                    <div className="bridge-draft-value">
                      <strong>{fh(result.quote.price_fh)} FH</strong>
                      <span>
                        {bt("minutes", { count: result.draft.minutes })}
                      </span>
                    </div>
                  )}
                </>
              )}
              {result.boundaries.length > 0 && (
                <details>
                  <summary>{bt("boundaries")}</summary>
                  <ul>
                    {result.boundaries.map((boundary, index) => (
                      <li key={index}>{boundary}</li>
                    ))}
                  </ul>
                </details>
              )}
              {result.draft && (
                <button
                  type="button"
                  className="button outline"
                  disabled={submission.busy || published}
                  onClick={() => onDraft(result.draft!)}
                >
                  {bt("reviewDraft")}
                  <ArrowUpRight size={17} />
                </button>
              )}
            </div>
          ) : (
            <div className="bridge-contribution-promise">
              <Mascot pose={submission.busy ? "read" : "wave"} />
              <p>{bt("aiHint")}</p>
            </div>
          )}
          <button
            type="button"
            className="text-button bridge-write-own"
            onClick={() => onDraft()}
          >
            {bt("manual")}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
