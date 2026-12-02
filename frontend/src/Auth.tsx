import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";
import { post } from "./api";
import type { User } from "./api";
import {
  Brand,
  ErrorNotice,
  Field,
  LanguageSwitcher,
  Mascot,
  useSubmission,
} from "./ui";
import { useLocale } from "./i18n";
import { authCopy } from "./locales/auth";
import { Rules } from "./safety";

export default function Auth({
  initialRegister,
  close,
  onSuccess,
  themeToggle,
}: {
  initialRegister: boolean;
  close: () => void;
  onSuccess: (user: User) => void;
  themeToggle: ReactNode;
}) {
  const { locale } = useLocale(),
    copy = authCopy[locale],
    reduced = useReducedMotion();
  const [register, setRegister] = useState(initialRegister),
    [step, setStep] = useState(0),
    [rules, setRules] = useState(false),
    [showPassword, setShowPassword] = useState(false),
    [passwordFocused, setPasswordFocused] = useState(false),
    [transitionKey, setTransitionKey] = useState(0);
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    adult: false,
  });
  const submission = useSubmission();
  function changeMode(next: boolean) {
    if (next === register || submission.busy) return;
    setRegister(next);
    setStep(0);
    setPasswordFocused(false);
    setTransitionKey((value) => value + 1);
    submission.reset();
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    if (register && step === 0) {
      setStep(1);
      return;
    }
    await submission.run(async () => {
      const result = await post<User>(
        `/auth/${register ? "register" : "login"}`,
        register
          ? {
              name: values.name,
              email: values.email,
              password: values.password,
              adult_confirmed: values.adult,
            }
          : { email: values.email, password: values.password },
      );
      onSuccess(result);
    });
  }
  return (
    <main className="auth-scene">
      <header className="auth-header">
        <Brand onClick={close} />
        <div>
          <LanguageSwitcher />
          {themeToggle}
          <button
            type="button"
            className="icon-button auth-back"
            onClick={close}
            aria-label={copy.returnHome}
          >
            <ArrowUpRight size={22} />
          </button>
        </div>
      </header>
      <div className="auth-stage">
        <section className="auth-story" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="auth-story-copy"
              key={register ? "join" : "return"}
              initial={reduced ? false : { y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h1>{register ? copy.artTitle : copy.artLogin}</h1>
              <p>{register ? copy.artBody : copy.artLoginBody}</p>
            </motion.div>
          </AnimatePresence>
          <div className="auth-illustration">
            <img src="/fwd-guide.webp" alt="" width="960" height="960" />
            <span className="auth-orbit" />
          </div>
          <div className="auth-exchange-line">
            <span>{copy.give}</span>
            <ArrowRight size={17} />
            <span>{copy.earn}</span>
            <ArrowRight size={17} />
            <span>{copy.receive}</span>
          </div>
        </section>
        <section className="auth-form-surface">
          {transitionKey > 0 && !reduced && (
            <motion.div
              key={transitionKey}
              className="auth-curtain"
              aria-hidden="true"
              initial={{ x: "-105%" }}
              animate={{ x: "105%" }}
              transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            >
              <span>FWD</span>
            </motion.div>
          )}
          <div
            className="auth-mode-switch"
            role="group"
            aria-label={copy.stepLabel}
          >
            <button
              type="button"
              className={!register ? "active" : ""}
              onClick={() => changeMode(false)}
              disabled={submission.busy}
            >
              {!register && (
                <motion.span
                  layoutId="auth-mode"
                  transition={{ type: "spring", stiffness: 330, damping: 30 }}
                />
              )}
              <span>{copy.login}</span>
            </button>
            <button
              type="button"
              className={register ? "active" : ""}
              onClick={() => changeMode(true)}
              disabled={submission.busy}
            >
              {register && (
                <motion.span
                  layoutId="auth-mode"
                  transition={{ type: "spring", stiffness: 330, damping: 30 }}
                />
              )}
              <span>{copy.register}</span>
            </button>
          </div>
          <div className="auth-form-content">
            <div className="auth-guide">
              <Mascot
                pose={
                  passwordFocused
                    ? "sleep"
                    : register && step === 1
                      ? "guide"
                      : "wave"
                }
              />
              <span>
                {passwordFocused
                  ? copy.privacyCue
                  : register
                    ? copy.guideCue
                    : copy.accountCue}
              </span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${register}-${step}`}
                initial={
                  reduced ? false : { opacity: 0, x: 20, filter: "blur(4px)" }
                }
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -15, filter: "blur(3px)" }}
                transition={{ duration: 0.23, ease: [0.22, 1, 0.36, 1] }}
              >
                <header className="auth-form-heading">
                  <h2>{register ? copy.join : copy.welcome}</h2>
                  <p>{register ? copy.introJoin : copy.introLogin}</p>
                </header>
                {register && (
                  <ol className="auth-steps" aria-label={copy.stepLabel}>
                    <li className={step === 0 ? "active" : "complete"}>
                      <span>{step > 0 ? <Check size={12} /> : 1}</span>
                      {copy.stepOne}
                    </li>
                    <li className={step === 1 ? "active" : ""}>
                      <span>2</span>
                      {copy.stepTwo}
                    </li>
                  </ol>
                )}
                <form onSubmit={submit}>
                  {register && step === 0 && (
                    <Field label={copy.name}>
                      <input
                        name="name"
                        value={values.name}
                        onChange={(event) =>
                          setValues({ ...values, name: event.target.value })
                        }
                        required
                        minLength={2}
                        maxLength={100}
                        autoComplete="name"
                        placeholder={copy.nameExample}
                      />
                    </Field>
                  )}
                  {(!register || step === 0) && (
                    <Field label={copy.email}>
                      <input
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={(event) =>
                          setValues({ ...values, email: event.target.value })
                        }
                        required
                        autoComplete="email"
                        placeholder={copy.emailExample}
                      />
                    </Field>
                  )}
                  {(!register || step === 1) && (
                    <Field
                      label={copy.password}
                      hint={register ? copy.passwordHint : undefined}
                    >
                      <span className="password-field">
                        <input
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={values.password}
                          onChange={(event) =>
                            setValues({
                              ...values,
                              password: event.target.value,
                            })
                          }
                          onFocus={() => setPasswordFocused(true)}
                          onBlur={() => setPasswordFocused(false)}
                          minLength={10}
                          maxLength={128}
                          required
                          autoComplete={
                            register ? "new-password" : "current-password"
                          }
                          autoFocus={register && step === 1}
                        />
                        <button
                          type="button"
                          aria-label={
                            showPassword ? copy.hidePassword : copy.showPassword
                          }
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff size={19} />
                          ) : (
                            <Eye size={19} />
                          )}
                        </button>
                      </span>
                    </Field>
                  )}
                  {register && step === 1 && (
                    <>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={values.adult}
                          onChange={(event) =>
                            setValues({
                              ...values,
                              adult: event.target.checked,
                            })
                          }
                          required
                        />
                        <span>{copy.consent}</span>
                      </label>
                      <button
                        type="button"
                        className="text-button rules-link"
                        onClick={() => setRules(true)}
                      >
                        {copy.rules}
                        <ArrowUpRight size={14} />
                      </button>
                    </>
                  )}
                  <ErrorNotice message={submission.error} />
                  <div className="auth-submit-row">
                    {register && step === 1 && (
                      <button
                        type="button"
                        className="button outline"
                        onClick={() => {
                          setStep(0);
                          setPasswordFocused(false);
                          submission.reset();
                        }}
                        disabled={submission.busy}
                      >
                        <ArrowLeft size={17} />
                        {copy.back}
                      </button>
                    )}
                    <button
                      type="submit"
                      className="button accent"
                      disabled={submission.busy}
                    >
                      {submission.busy ? (
                        <>
                          <LoaderCircle size={19} className="spin" />
                          {copy.working}
                        </>
                      ) : (
                        <>
                          {register
                            ? step === 0
                              ? copy.continue
                              : copy.create
                            : copy.login}
                          <ArrowRight size={19} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </AnimatePresence>
            <p className="auth-switch-copy">
              {register ? copy.switchLogin : copy.switchJoin}
              <button
                type="button"
                onClick={() => changeMode(!register)}
                disabled={submission.busy}
              >
                {register ? copy.login : copy.register}
                <ArrowUpRight size={14} />
              </button>
            </p>
            <p className="auth-zero-note">{copy.zero}</p>
          </div>
        </section>
      </div>
      {rules && <Rules close={() => setRules(false)} />}
    </main>
  );
}
