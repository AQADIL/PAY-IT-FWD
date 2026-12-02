import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Compass,
  HandHeart,
  Home,
  LogOut,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { api, post, fh, ApiError } from "./api";
import type { Config, User } from "./api";
import {
  Brand,
  ErrorNotice,
  Field,
  Loading,
  Submit,
  useSubmission,
} from "./ui";
import Landing from "./Landing";
import { Rules } from "./safety";
import {
  BookingsPage,
  CommunityPage,
  ExplorePage,
  HomePage,
  ModerationPage,
  ProfilePage,
  WalletPage,
} from "./pages";

type Route =
  | "home"
  | "explore"
  | "bookings"
  | "wallet"
  | "community"
  | "profile"
  | "moderation";
const navItems: { id: Route; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Мой план", icon: Home },
  { id: "explore", label: "Найти помощь", icon: Compass },
  { id: "bookings", label: "Обмены", icon: HandHeart },
  { id: "wallet", label: "Мои часы", icon: Wallet },
];

function Auth({
  close,
  onSuccess,
  initialRegister,
}: {
  close: () => void;
  onSuccess: (user: User) => void;
  initialRegister: boolean;
}) {
  const [register, setRegister] = useState(initialRegister);
  const [rules, setRules] = useState(false);
  const form = useSubmission();
  return (
    <main className="auth-page">
      <div className="auth-art">
        <Brand onClick={close} />
        <div>
          <h1>
            Начинается
            <br />с тебя.
          </h1>
          <p>
            Твои навыки могут стать
            <br />
            чьей-то следующей возможностью.
          </p>
        </div>
        <span>PAY IT FWD</span>
      </div>
      <section className="auth-panel">
        <button
          className="icon-button auth-close"
          aria-label="Вернуться на главную"
          onClick={close}
        >
          <X />
        </button>
        <div className="auth-form">
          <h2>{register ? "Присоединиться" : "С возвращением"}</h2>
          <p>
            {register
              ? "Создай профиль и расскажи, чем можешь помочь."
              : "Войди, чтобы продолжить обмен."}
          </p>
          <form
            onSubmit={form.submit(async (data) => {
              const user = await post<User>(
                `/auth/${register ? "register" : "login"}`,
                Object.fromEntries([
                  ...data.entries(),
                  ...(register
                    ? [["adult_confirmed", true] as [string, any]]
                    : []),
                ]),
              );
              onSuccess(user);
            })}
          >
            {register && (
              <Field label="Имя">
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                />
              </Field>
            )}
            {register && (
              <button
                type="button"
                className="text-button rules-link"
                onClick={() => setRules(true)}
              >
                Прочитать правила и условия обработки данных
              </button>
            )}
            <Field label="Электронная почта">
              <input name="email" type="email" required autoComplete="email" />
            </Field>
            <Field label="Пароль" hint={register ? "Не менее 10 символов" : ""}>
              <input
                name="password"
                type="password"
                required
                minLength={register ? 10 : 1}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
              />
            </Field>
            {register && (
              <label className="checkbox-label">
                <input type="checkbox" required />
                Мне исполнилось 18 лет. Я согласен соблюдать правила обмена и
                уважать других участников.
              </label>
            )}
            <ErrorNotice message={form.error} />
            <Submit busy={form.busy}>
              {register ? "Создать аккаунт" : "Войти"}
            </Submit>
          </form>
          <button
            className="auth-switch text-button"
            onClick={() => setRegister(!register)}
          >
            {register
              ? "Уже есть аккаунт? Войти"
              : "Первый раз здесь? Присоединиться"}
          </button>
        </div>
      </section>
      {rules && <Rules close={() => setRules(false)} />}
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null),
    [checking, setChecking] = useState(true),
    [auth, setAuth] = useState<"login" | "register" | null>(null),
    [config, setConfig] = useState<Config | null>(null);
  const [route, setRoute] = useState<Route>(
    (location.hash.slice(2).split("?")[0] || "home") as Route,
  );
  const [dark, setDark] = useState(() =>
    localStorage.getItem("theme")
      ? localStorage.getItem("theme") === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [networkError, setNetworkError] = useState("");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  async function refreshUser() {
    try {
      setUser(await api<User>("/auth/me"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUser(null);
      else
        setNetworkError(
          error instanceof Error
            ? error.message
            : "Не удалось обновить данные аккаунта",
        );
    }
  }
  useEffect(() => {
    void api<Config>("/config")
      .then(setConfig)
      .catch(() =>
        setNetworkError(
          "Сервер временно недоступен. Обновите страницу после восстановления подключения.",
        ),
      );
    void refreshUser().finally(() => setChecking(false));
    const listener = () =>
      setRoute((location.hash.slice(2).split("?")[0] || "home") as Route);
    window.addEventListener("hashchange", listener);
    return () => window.removeEventListener("hashchange", listener);
  }, []);
  function navigate(value: Route) {
    location.hash = `/${value}`;
    setRoute(value.split("?")[0] as Route);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const toggle = (
    <button
      className="icon-button theme-toggle"
      onClick={() => setDark(!dark)}
      aria-label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
    >
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
  const shared = { user: user!, config, navigate, refreshUser };
  return (
    <MotionConfig reducedMotion="user">
      {checking ? (
        <div className="boot">
          <Brand />
          <Loading />
        </div>
      ) : !user ? (
        auth ? (
          <Auth
            initialRegister={auth === "register"}
            close={() => setAuth(null)}
            onSuccess={(value) => {
              setUser(value);
              setAuth(null);
              navigate("home");
            }}
          />
        ) : (
          <>
            <Landing
              start={() => setAuth("register")}
              login={() => setAuth("login")}
              themeToggle={toggle}
              config={config}
            />
            {networkError && (
              <div className="network-banner">
                <ErrorNotice message={networkError} />
              </div>
            )}
          </>
        )
      ) : (
        <div className="app-shell">
          <aside className="sidebar">
            <Brand onClick={() => navigate("home")} />
            <nav aria-label="Основная навигация">
              {navItems.map((item) => (
                <button
                  className={route === item.id ? "nav-item active" : "nav-item"}
                  onClick={() => navigate(item.id)}
                  key={item.id}
                >
                  <item.icon size={21} />
                  <span>{item.label}</span>
                  {route === item.id && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="nav-indicator"
                    />
                  )}
                </button>
              ))}
            </nav>
            <div className="sidebar-community">
              <span className="small-label">Сообщество</span>
              <button
                className={`nav-item ${route === "community" ? "active" : ""}`}
                onClick={() => navigate("community")}
              >
                <Plus size={21} />
                <span>Первый заработок</span>
              </button>
              {["founder", "moderator"].includes(user.role) && (
                <button
                  className={`nav-item ${route === "moderation" ? "active" : ""}`}
                  onClick={() => navigate("moderation")}
                >
                  <ShieldCheck size={21} />
                  <span>Модерация</span>
                </button>
              )}
            </div>
            <div className="sidebar-bottom">
              <button
                className="profile-link"
                onClick={() => navigate("profile")}
              >
                <span className="avatar">{user.name.slice(0, 1)}</span>
                <span>
                  <strong>{user.name}</strong>
                  <small>Мой профиль</small>
                </span>
              </button>
              <div>
                {toggle}
                <button
                  className="icon-button"
                  aria-label="Выйти"
                  onClick={async () => {
                    try {
                      await post("/auth/logout");
                      setUser(null);
                      location.hash = "";
                    } catch (error) {
                      setNetworkError(
                        error instanceof Error
                          ? error.message
                          : "Не удалось выйти",
                      );
                    }
                  }}
                >
                  <LogOut size={19} />
                </button>
              </div>
            </div>
          </aside>
          <div className="app-main">
            <header className="app-topbar">
              <div className="mobile-brand">
                <Brand compact onClick={() => navigate("home")} />
              </div>
              <span className="community-label">
                {config?.community_name || "PAY IT FWD"}
              </span>
              <div className="topbar-actions">
                <button
                  className="balance-chip"
                  onClick={() => navigate("wallet")}
                >
                  <span>{fh(user.available_fh)}</span> FH
                </button>
                <span className="mobile-theme">{toggle}</span>
                <button
                  className="icon-button"
                  aria-label="Мой профиль"
                  onClick={() => navigate("profile")}
                >
                  <UserRound size={20} />
                </button>
              </div>
            </header>
            <ErrorNotice message={networkError} />
            {user.suspended && (
              <div className="notice error">
                Новые обмены приостановлены модератором. Действующие
                договорённости и доказательства остаются доступны.
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.main
                className="page-content"
                key={route}
                initial={{ opacity: 0.5, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {route === "home" && <HomePage {...shared} />}
                {route === "explore" && <ExplorePage {...shared} />}
                {route === "bookings" && <BookingsPage {...shared} />}
                {route === "wallet" && <WalletPage {...shared} />}
                {route === "community" && <CommunityPage {...shared} />}
                {route === "profile" && <ProfilePage {...shared} />}
                {route === "moderation" && <ModerationPage {...shared} />}
                {![
                  "home",
                  "explore",
                  "bookings",
                  "wallet",
                  "community",
                  "profile",
                  "moderation",
                ].includes(route) && <HomePage {...shared} />}
              </motion.main>
            </AnimatePresence>
          </div>
          <nav className="bottom-nav" aria-label="Мобильная навигация">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={route === item.id ? "active" : ""}
                onClick={() => navigate(item.id)}
              >
                <item.icon size={21} />
                <span>
                  {item.id === "home"
                    ? "План"
                    : item.id === "explore"
                      ? "Помощь"
                      : item.id === "wallet"
                        ? "Часы"
                        : item.label}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </MotionConfig>
  );
}
