import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  LoaderCircle,
  X,
} from "lucide-react";
import { api } from "./api";

export function useResource<T>(path: string, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
          reason instanceof Error ? reason.message : "Ошибка подключения",
        );
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [path]);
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
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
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
  if (!message) return null;
  return (
    <div role="alert" className="notice error">
      <AlertCircle size={18} />
      <span>{message}</span>
      {retry && (
        <button className="text-button" onClick={retry}>
          Повторить
        </button>
      )}
    </div>
  );
}
export function Success({ children }: { children: ReactNode }) {
  return (
    <div className="notice success" role="status">
      <Check size={18} />
      {children}
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={24} />
      <span>Загружаем</span>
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
        <Mascot />
        <span className="empty-icon">{icon}</span>
      </div>
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function Mascot() {
  return (
    <svg
      className="mascot-silhouette"
      viewBox="0 0 120 140"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 48C17 48 20 76 10 70M89 48c14-4 14-22 22-18"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="m44 117-3 12H28M76 117l4 12h13"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M28 16h64v13c0 20-13 25-20 36 7 11 20 16 20 36v13H28v-13c0-20 13-25 20-36-7-11-20-16-20-36V16Z"
        fill="var(--mascot-glass)"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M37 32h46c-2 11-12 17-23 26C49 49 39 43 37 32Zm23 44c11 10 21 13 23 28H37c2-15 12-18 23-28Z"
        fill="var(--lime)"
      />
      <path
        d="M51 42v5M69 42v5"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M55 53c3 3 7 3 10 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 15h72M24 115h72"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
      />
    </svg>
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
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    ref.current?.showModal();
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
      onCancel={close}
      className="dialog"
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <div className="dialog-inner">
        <header>
          <h2 id={titleId}>{title}</h2>
          <button className="icon-button" aria-label="Закрыть" onClick={close}>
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
  return (
    <button type="submit" className="button primary" disabled={busy}>
      {busy ? (
        <>
          <LoaderCircle size={18} className="spin" />
          Сохраняем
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
  return (
    <button
      className="brand"
      onClick={onClick}
      aria-label="PAY IT FWD — главная"
    >
      <Mark />
      {!compact && (
        <span>
          PAY IT
          <br />
          <strong>FWD</strong>
        </span>
      )}
    </button>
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
      <ArrowUpRight size={19} />
    </a>
  );
}
export function useSubmission() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await action();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Не удалось сохранить",
      );
    } finally {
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
  return { busy, error, success, setSuccess, run, submit };
}
