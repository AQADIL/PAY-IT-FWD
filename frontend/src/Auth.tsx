import { forwardRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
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

const panelSpring = { type: "spring", stiffness: 280, damping: 30 } as const;

const AuthPanel = forwardRef<HTMLDivElement, { children: ReactNode }>(
  function AuthPanel({ children }, ref) {
    const present = useIsPresent(),
      reduced = useReducedMotion();
    return (
      <motion.div
        ref={ref}
        className="auth-panel"
        layout="position"
        inert={!present}
        aria-hidden={!present || undefined}
        initial={
          reduced ? false : { opacity: 0, y: 18, scale: 0.985, rotateX: -3 }
        }
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        exit={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, y: -10, scale: 0.985, rotateX: 2 }
        }
        transition={{
          ...panelSpring,
          opacity: { duration: reduced ? 0 : 0.18 },
        }}
      >
        {children}
      </motion.div>
    );
  },
);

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
    [passwordFocused, setPasswordFocused] = useState(false);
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
          <motion.div
            className="auth-story-text"
            layout
            transition={panelSpring}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                className="auth-story-copy"
                layout="position"
                key={register ? "join" : "return"}
                initial={reduced ? false : { y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ ...panelSpring, opacity: { duration: 0.2 } }}
              >
                <h1>{register ? copy.artTitle : copy.artLogin}</h1>
                <p>{register ? copy.artBody : copy.artLoginBody}</p>
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <div className="auth-illustration">
            <motion.img
              src="/fwd-guide.webp"
              alt=""
              width="960"
              height="960"
              animate={
                reduced
                  ? {}
                  : { y: register ? -8 : 5, rotate: register ? -1 : 1 }
              }
              transition={{ type: "spring", stiffness: 85, damping: 19 }}
            />
            <motion.span
              className="auth-orbit"
              animate={{ rotate: register ? -25 : -12, scaleY: 0.75 }}
              transition={panelSpring}
            />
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
          <motion.div
            layout="position"
            transition={panelSpring}
            className="auth-mode-switch"
            role="group"
            aria-label={copy.modeLabel}
          >
            <button
              type="button"
              className={!register ? "active" : ""}
              aria-pressed={!register}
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
              aria-pressed={register}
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
          </motion.div>
          <motion.div
            layout
            transition={panelSpring}
            className="auth-form-content"
          >
            <motion.div
              layout="position"
              transition={panelSpring}
              className="auth-guide"
            >
              <motion.div
                className="auth-guide-character"
                animate={
                  reduced
                    ? {}
                    : {
                        y: passwordFocused ? 3 : 0,
                        rotate: passwordFocused ? -3 : register ? 2 : 0,
                      }
                }
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
              >
                <Mascot
                  pose={
                    passwordFocused
                      ? "sleep"
                      : register && step === 1
                        ? "guide"
                        : "wave"
                  }
                />
              </motion.div>
              <span>
                {passwordFocused
                  ? copy.privacyCue
                  : register
                    ? copy.guideCue
                    : copy.accountCue}
              </span>
            </motion.div>
            <motion.div
              layout
              transition={panelSpring}
              className="auth-panel-stack"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <AuthPanel key={`${register}-${step}`}>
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
                              showPassword
                                ? copy.hidePassword
                                : copy.showPassword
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
                </AuthPanel>
              </AnimatePresence>
            </motion.div>
            <motion.p
              layout="position"
              transition={panelSpring}
              className="auth-switch-copy"
            >
              {register ? copy.switchLogin : copy.switchJoin}
              <button
                type="button"
                onClick={() => changeMode(!register)}
                disabled={submission.busy}
              >
                {register ? copy.login : copy.register}
                <ArrowUpRight size={14} />
              </button>
            </motion.p>
            <motion.p
              layout="position"
              transition={panelSpring}
              className="auth-zero-note"
            >
              {copy.zero}
            </motion.p>
          </motion.div>
        </section>
      </div>
      {rules && <Rules close={() => setRules(false)} />}
    </main>
  );
}
