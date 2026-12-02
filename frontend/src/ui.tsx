import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { FormEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Globe2,
  LoaderCircle,
  X,
} from "lucide-react";
import { api } from "./api";
import { getLocale, useLocale } from "./i18n";
import type { Locale } from "./i18n";
import { uiCopy } from "./locales/ui";

export function useResource<T>(path: string, initial: T) {
  const { locale } = useLocale();
  const [data, setData] = useState<T>(initial),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const sequence = useRef(0);
  const reload = useCallback(async () => {
    const current = ++sequence.current;
    setLoading(true);
    try {
      const result = await api<T>(path);
      if (current === sequence.current) {
        setData(result);
        setError("");
      }
    } catch (reason) {
      if (current === sequence.current)
        setError(
          reason instanceof Error
            ? reason.message
            : uiCopy[getLocale()].connection,
        );
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [path, locale]);
  useEffect(() => {
    void reload();
    return () => {
      sequence.current++;
    };
  }, [reload]);
  return { data, loading, error, reload, setData };
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  const labelId = useId(),
    hintId = useId();
  type ChildProps = {
    children?: ReactNode;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
  };
  function associateControls(nodes: ReactNode): ReactNode {
    return Children.map(nodes, (child) => {
      if (!isValidElement<ChildProps>(child)) return child;
      if (
        typeof child.type === "string" &&
        ["input", "select", "textarea"].includes(child.type)
      ) {
        const description = [
          child.props["aria-describedby"],
          hint ? hintId : undefined,
        ]
          .filter(Boolean)
          .join(" ");
        return cloneElement(child, {
          "aria-labelledby": child.props["aria-labelledby"] || labelId,
          ...(description ? { "aria-describedby": description } : {}),
        });
      }
      return child.props.children
        ? cloneElement(child, {
            children: associateControls(child.props.children),
          })
        : child;
    });
  }
  return (
    <label className="field">
      <span id={labelId}>{label}</span>
      <span className="field-control">{associateControls(children)}</span>
      {hint && <small id={hintId}>{hint}</small>}
    </label>
  );
}
export function ErrorNotice({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  const { locale } = useLocale();
  if (!message) return null;
  return (
    <div role="alert" className="notice error">
      <AlertCircle size={19} />
      <span>{message}</span>
      {retry && (
        <button type="button" className="text-button" onClick={retry}>
          {uiCopy[locale].retry}
        </button>
      )}
    </div>
  );
}
export function Success({ children }: { children: ReactNode }) {
  return (
    <div className="notice success" role="status">
      <Check size={19} />
      {children}
    </div>
  );
}
export function Loading() {
  const { locale } = useLocale();
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={24} />
      <span>{uiCopy[locale].loading}</span>
    </div>
  );
}
export function Empty({
  icon,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-mascot">
        <Mascot pose="guide" />
        <span className="empty-icon">{icon}</span>
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
type MascotPose =
  "wave" | "guide" | "read" | "celebrate" | "sleep" | "think" | "rest";
export function Mascot({
  pose = "wave",
  className = "",
}: {
  pose?: MascotPose;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const sleeping = pose === "sleep" || pose === "rest",
    reading = pose === "read" || pose === "think",
    celebrating = pose === "celebrate";
  const left = sleeping
    ? "M34 72 C12 52 35 32 53 40"
    : celebrating
      ? "M34 72 C18 64 10 32 16 24"
      : reading
        ? "M34 72 C17 84 33 96 53 85"
        : "M34 72 C18 64 15 82 7 73";
  const right = sleeping
    ? "M86 72 C107 52 86 32 67 40"
    : celebrating
      ? "M86 72 C102 64 110 32 104 24"
      : reading
        ? "M86 72 C104 84 88 96 67 85"
        : pose === "guide"
          ? "M86 72 C101 63 109 64 116 54"
          : "M86 72 C103 59 105 38 113 32";
  const movement = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 190, damping: 19 };
  return (
    <motion.svg
      className={`mascot-silhouette ${className}`}
      viewBox="0 0 120 140"
      fill="none"
      aria-hidden="true"
      animate={{
        rotate: celebrating ? -5 : reading ? 3 : 0,
        y: celebrating ? -3 : 0,
      }}
      transition={movement}
    >
      <path
        d="m43 115-3 14H26m51-14 3 14h14"
        stroke="var(--mascot-frame)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <motion.path
        d={left}
        animate={{ d: left }}
        transition={movement}
        stroke="var(--mascot-frame)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <motion.path
        d={right}
        animate={{ d: right }}
        transition={movement}
        stroke="var(--mascot-frame)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M28 16h64v13c0 20-13 25-20 36 7 11 20 16 20 36v13H28v-13c0-20 13-25 20-36-7-11-20-16-20-36V16Z"
        fill="var(--mascot-glass)"
        stroke="var(--mascot-frame)"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M37 35h46c-3 9-12 15-23 23-11-8-20-14-23-23Zm23 41c11 10 21 13 23 28H37c2-15 12-18 23-28Z"
        fill="var(--accent)"
      />
      <motion.g
        animate={{ y: reading ? 3 : 0, opacity: sleeping ? 0.15 : 1 }}
        transition={movement}
      >
        <path
          d="M49 32v7M71 32v7"
          stroke="var(--mascot-frame)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M54 47q6 6 12 0"
          stroke="var(--mascot-frame)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </motion.g>
      <path
        d="M24 15h72M24 115h72"
        stroke="var(--mascot-frame)"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {sleeping && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <path
            d="M34 72C12 52 35 32 53 40m33 32C107 52 86 32 67 40"
            stroke="var(--mascot-frame)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="m47 38 3-8m1 9 4-8m19 7-3-8m-1 9-4-8"
            stroke="var(--mascot-frame)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </motion.g>
      )}
    </motion.svg>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    closing = useRef(false),
    backdropPress = useRef(false),
    titleId = useId(),
    { locale } = useLocale();
  function requestClose() {
    if (closing.current) return;
    closing.current = true;
    ref.current?.close();
    close();
  }
  useEffect(() => {
    const element = ref.current;
    if (element && !element.open) element.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={requestClose}
      className="dialog"
      onPointerDown={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        backdropPress.current =
          event.target === event.currentTarget &&
          (event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom);
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === ref.current && backdropPress.current)
          requestClose();
      }}
    >
      <div className="dialog-inner">
        <header>
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label={uiCopy[locale].close}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              requestClose();
            }}
          >
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function Submit({
  busy,
  children,
}: {
  busy: boolean;
  children: ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <button type="submit" className="button primary" disabled={busy}>
      {busy ? (
        <>
          <LoaderCircle size={18} className="spin" />
          {uiCopy[locale].saving}
        </>
      ) : (
        children
      )}
    </button>
  );
}
export function PageHeading({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </header>
  );
}
export function Mark({ large = false }: { large?: boolean }) {
  return (
    <span className={`brand-symbol ${large ? "large" : ""}`} aria-hidden="true">
      <i />
      <i />
    </span>
  );
}
export function Brand({
  onClick,
  compact = false,
}: {
  onClick?: () => void;
  compact?: boolean;
}) {
  const { locale } = useLocale();
  return (
    <button
      type="button"
      className="brand"
      onClick={onClick}
      aria-label={uiCopy[locale].home}
    >
      <Mark />
      {!compact && (
        <span>
          PAY IT <strong>FWD</strong>
        </span>
      )}
    </button>
  );
}
export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  return (
    <label className="language-switcher">
      <Globe2 size={16} aria-hidden="true" />
      <span className="sr-only">{uiCopy[locale].language}</span>
      <select
        aria-label={uiCopy[locale].language}
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
      >
        <option value="en">EN</option>
        <option value="kk">ҚАЗ</option>
        <option value="ru">RU</option>
      </select>
      <ChevronDown size={12} aria-hidden="true" />
    </label>
  );
}
export function ActionLink({
  children,
  href,
}: {
  children: ReactNode;
  href: string;
}) {
  return (
    <a className="action-link" href={href}>
      {children}
      <ArrowUpRight size={18} />
    </a>
  );
}
export function useSubmission() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const pending = useRef(false);
  async function run(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await action();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : uiCopy[getLocale()].saveError,
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  function submit(action: (form: FormData) => Promise<void>) {
    return (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run(() => action(form));
    };
  }
  function reset() {
    setError("");
    setSuccess("");
  }
  return { busy, error, success, setSuccess, run, submit, reset };
}
