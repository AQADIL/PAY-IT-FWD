import { useLocale } from "./i18n";
import { p } from "./locales/pages";
import { useState } from "react";
import { LogOut, ShieldCheck } from "lucide-react";
import { api, post, statusName } from "./api";
import type { Booking, User } from "./api";
import {
  ErrorNotice,
  Field,
  Modal,
  Submit,
  Success,
  useResource,
  useSubmission,
} from "./ui";
export function Rules({ close }: { close: () => void }) {
  useLocale();
  return (
    <Modal title={p("rulesAndYourData")} close={close}>
      <div className="rules-copy">
        <h3>{p("anExchangeForAdults")}</h3>
        <p>{p("youMustBe18OrOlderHelp")}</p>
        <h3>{p("howHoursWork")}</h3>
        <p>{p("forwardHoursAreInternalExchangeUnitsYou")}</p>
        <h3>{p("agreementsAndDisputes")}</h3>
        <p>{p("bookingHoldsFhBothPeopleConfirmThe")}</p>
        <h3>{p("checkingSkills")}</h3>
        <p>{p("aModeratorReviewsTheDescriptionAndWork")}</p>
        <h3>{p("whatWeStore")}</h3>
        <p>{p("weStoreYourProfileOffersExchangesMessages")}</p>
        <h3>{p("whenAiIsInvolved")}</h3>
        <p>{p("whenYouRequestAPlanOrEstimate")}</p>
      </div>
    </Modal>
  );
}
export function BlockParticipant({ id, name }: { id: string; name: string }) {
  useLocale();
  const form = useSubmission();
  return (
    <details className="problem-details">
      <summary>{p("limitContactWithThisPerson")}</summary>
      <p className="field-hint">
        {p("newExchangesWith") + " "}
        {name}
        {" " + p("willBeUnavailableCompleteTheCurrentExchange")}
      </p>
      <ErrorNotice message={form.error} />
      {form.success ? (
        <Success>{form.success}</Success>
      ) : (
        <button
          className="button outline"
          disabled={form.busy}
          onClick={() =>
            form.run(async () => {
              await post("/blocks", { blocked_id: id });
              form.setSuccess(p("personBlockedYouCanUnblockThemIn"));
            })
          }
        >
          {p("blockThisPerson")}
        </button>
      )}
    </details>
  );
}
export function ProfileControls() {
  useLocale();
  const [rules, setRules] = useState(false);
  const blocks = useResource<
      {
        id: string;
        name: string;
      }[]
    >("/blocks", []),
    form = useSubmission();
  return (
    <section className="profile-controls">
      <h3>
        <ShieldCheck size={19} />
        {p("accountControls")}
      </h3>
      {blocks.data.length > 0 && (
        <div className="blocked-list">
          {blocks.data.map((person) => (
            <div key={person.id}>
              <span>{person.name}</span>
              <button
                className="text-button"
                disabled={form.busy}
                onClick={() =>
                  form.run(async () => {
                    await api(`/blocks/${person.id}`, { method: "DELETE" });
                    await blocks.reload();
                  })
                }
              >
                {p("unblock")}
              </button>
            </div>
          ))}
        </div>
      )}
      <ErrorNotice message={form.error || blocks.error} />
      <button className="text-button" onClick={() => setRules(true)}>
        {p("rulesAndData")}
      </button>
      <button
        className="text-button"
        disabled={form.busy}
        onClick={() =>
          form.run(async () => {
            await post("/auth/logout");
            location.reload();
          })
        }
      >
        <LogOut size={16} />
        {p("signOut")}
      </button>
      {rules && <Rules close={() => setRules(false)} />}
    </section>
  );
}
export function BookingAppeal({
  booking,
  reload,
}: {
  booking: Booking;
  reload: () => Promise<void>;
}) {
  useLocale();
  const form = useSubmission();
  return (
    <section className="appeal-section">
      {booking.appeals?.map((appeal) => (
        <div className="notice" key={appeal.id}>
          <div>
            <strong>
              {p("appeal") + " "}
              {statusName[appeal.status] || appeal.status}
            </strong>
            <p>{appeal.reason}</p>
            {appeal.resolution_reason && <p>{appeal.resolution_reason}</p>}
          </div>
        </div>
      ))}
      {["resolved", "completed"].includes(booking.status) &&
        !booking.appeals?.length && (
          <details className="problem-details">
            <summary>{p("disagreeWithTheOutcome")}</summary>
            <p className="field-hint">{p("youCanAppealWithin7DaysOf")}</p>
            <form
              onSubmit={form.submit(async (data) => {
                await post(`/bookings/${booking.id}/appeal`, {
                  text: data.get("text"),
                });
                await reload();
                form.setSuccess(p("appealSentForReview"));
              })}
            >
              <Field label={p("whatShouldBeReconsidered")}>
                <textarea
                  name="text"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={3}
                />
              </Field>
              <ErrorNotice message={form.error} />
              {form.success ? (
                <Success>{form.success}</Success>
              ) : (
                <Submit busy={form.busy}>{p("submitAppeal")}</Submit>
              )}
            </form>
          </details>
        )}
    </section>
  );
}
export function PrivateEvidence({
  booking,
  reload,
}: {
  booking: Booking;
  reload: () => Promise<void>;
}) {
  useLocale();
  const form = useSubmission();
  if (!["disputed", "review"].includes(booking.status)) return null;
  return (
    <details className="problem-details">
      <summary>{p("shareEvidenceWithAModerator")}</summary>
      <p className="field-hint">{p("onlyYouAndAnIndependentModeratorCan")}</p>
      <form
        onSubmit={form.submit(async (data) => {
          await post(`/bookings/${booking.id}/evidence`, {
            text: data.get("text"),
          });
          await reload();
          form.setSuccess(p("evidenceSavedForTheModerator"));
        })}
      >
        <Field label={p("evidence2")}>
          <textarea
            name="text"
            minLength={10}
            maxLength={3000}
            required
            rows={4}
          />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>{p("sendToModerator")}</Submit>
        )}
      </form>
    </details>
  );
}
export function TaskModerationActions({
  task,
  saved,
}: {
  task: any;
  saved: () => Promise<void>;
}) {
  useLocale();
  const form = useSubmission();
  if (!["open", "submitted"].includes(task.status)) return null;
  const returning = task.status === "submitted";
  return (
    <details className="problem-details">
      <summary>
        {returning
          ? p("requestChangesToTheResult")
          : p("removeTaskAndReleaseItsHold")}
      </summary>
      <form
        onSubmit={form.submit(async (data) => {
          await post(
            `/moderation/tasks/${task.id}/${returning ? "return" : "cancel"}`,
            { text: data.get("text") },
          );
          await saved();
          form.setSuccess(
            returning
              ? p("taskReturnedToTheWorker")
              : p("taskRemovedItsHoldIsReleased"),
          );
        })}
      >
        <Field
          label={returning ? p("whatNeedsToChange") : p("cancellationReason")}
        >
          <textarea
            name="text"
            minLength={10}
            maxLength={2000}
            required
            rows={3}
          />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>
            {returning ? p("requestChanges") : p("removeTask")}
          </Submit>
        )}
      </form>
    </details>
  );
}
export function RestrictParticipant({ booking }: { booking: Booking }) {
  useLocale();
  const form = useSubmission();
  return (
    <details className="problem-details">
      <summary>{p("accountRestrictions")}</summary>
      <form
        onSubmit={form.submit(async (data) => {
          await post(`/moderation/users/${data.get("subject")}/restrict`, {
            suspended: data.get("action") === "restrict",
            reason: data.get("reason"),
          });
          form.setSuccess(p("accountRestrictionsUpdated"));
        })}
      >
        <Field label={p("participant")}>
          <select name="subject">
            <option value={booking.customer_id}>
              {booking.customer_name}
              {" " + p("customer")}
            </option>
            <option value={booking.provider_id}>
              {booking.provider_name}
              {" " + p("provider")}
            </option>
          </select>
        </Field>
        <Field label={p("action")}>
          <select name="action">
            <option value="restrict">{p("suspendNewExchanges")}</option>
            <option value="restore">{p("restoreAccess")}</option>
          </select>
        </Field>
        <Field label={p("reason")}>
          <textarea name="reason" required minLength={10} maxLength={2000} />
        </Field>
        <ErrorNotice message={form.error} />
        {form.success ? (
          <Success>{form.success}</Success>
        ) : (
          <Submit busy={form.busy}>{p("applyDecision")}</Submit>
        )}
      </form>
    </details>
  );
}
