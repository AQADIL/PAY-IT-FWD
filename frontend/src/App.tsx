import { p } from "./locales/pages";
import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowUpRight,
  Compass,
  GitMerge,
  HandHeart,
  Home,
  LogOut,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Wallet,
} from "lucide-react";
import { api, post, fh, ApiError } from "./api";
import type { Config, User } from "./api";
import {
  Brand,
  ErrorNotice,
  LanguageSwitcher,
  Loading,
  Mark,
  Mascot,
} from "./ui";
import { getLocale, LocaleProvider, useLocale } from "./i18n";
import { shellCopy } from "./locales/auth";
import { uiCopy } from "./locales/ui";
import Landing from "./Landing";
const Auth = lazy(() => import("./Auth"));
const Bridge = lazy(() => import("./Bridge"));
function lazyPage(name: keyof typeof import("./pages")) {
  return lazy(async () => ({ default: (await import("./pages"))[name] }));
}
const HomePage = lazyPage("HomePage"),
  ExplorePage = lazyPage("ExplorePage"),
  BookingsPage = lazyPage("BookingsPage"),
  WalletPage = lazyPage("WalletPage"),
  CommunityPage = lazyPage("CommunityPage"),
  ProfilePage = lazyPage("ProfilePage"),
  ModerationPage = lazyPage("ModerationPage");

type Route =
  | "home"
  | "explore"
  | "bookings"
  | "wallet"
  | "bridge"
  | "community"
  | "profile"
  | "moderation";
const routes: Route[] = [
  "home",
  "explore",
  "bookings",
  "wallet",
  "bridge",
  "community",
  "profile",
  "moderation",
];
const navItems = [
  { id: "home", short: "shortHome", icon: Home },
  { id: "explore", short: "shortExplore", icon: Compass },
  { id: "bookings", short: "shortBookings", icon: HandHeart },
  { id: "wallet", short: "shortWallet", icon: Wallet },
  { id: "bridge", short: "shortBridge", icon: GitMerge },
  { id: "community", short: "shortCommunity", icon: Plus },
] as const;
const mobileNavItems = navItems.filter((item) => item.id !== "community");
function routeFromHash() {
  const value = location.hash.slice(2).split("?")[0] as Route;
  return routes.includes(value) ? value : "home";
}

function AppSurface() {
  const { locale } = useLocale(),
    copy = shellCopy[locale],
    ui = uiCopy[locale];
  const [user, setUser] = useState<User | null>(null),
    [checking, setChecking] = useState(true),
    [auth, setAuth] = useState<"login" | "register" | null>(null),
    [config, setConfig] = useState<Config | null>(null),
    [route, setRoute] = useState<Route>(routeFromHash),
    [networkError, setNetworkError] = useState("");
  const [dark, setDark] = useState(() =>
    localStorage.getItem("theme")
      ? localStorage.getItem("theme") === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#121212" : "#f7f7f5");
  }, [dark]);
  useEffect(() => {
    document.title = uiCopy[locale].documentTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", uiCopy[locale].documentDescription);
  }, [locale]);
  async function refreshUser() {
    try {
      setUser(await api<User>("/auth/me"));
      setNetworkError("");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUser(null);
      else
        setNetworkError(
          error instanceof Error
            ? error.message
            : shellCopy[getLocale()].accountError,
        );
    }
  }
  useEffect(() => {
    void refreshUser().finally(() => setChecking(false));
    const listener = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", listener);
    return () => window.removeEventListener("hashchange", listener);
  }, []);
  useEffect(() => {
    let current = true;
    void api<Config>("/config")
      .then((value) => {
        if (current) {
          setConfig(value);
          setNetworkError("");
        }
      })
      .catch(() => {
        if (current) setNetworkError(shellCopy[getLocale()].offline);
      });
    return () => {
      current = false;
    };
  }, [locale]);
  function navigate(value: string) {
    location.hash = `/${value}`;
    setRoute(value.split("?")[0] as Route);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  async function logout() {
    try {
      await post("/auth/logout");
      setUser(null);
      setAuth(null);
      location.hash = "";
    } catch (error) {
      setNetworkError(
        error instanceof Error ? error.message : copy.logoutError,
      );
    }
  }
  const toggle = (
    <button
      type="button"
      className="icon-button theme-toggle"
      onClick={() => setDark(!dark)}
      aria-label={dark ? ui.light : ui.dark}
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
          <Suspense
            fallback={
              <div className="boot">
                <Loading />
              </div>
            }
          >
            <Auth
              initialRegister={auth === "register"}
              close={() => setAuth(null)}
              themeToggle={toggle}
              onSuccess={(value) => {
                setUser(value);
                setAuth(null);
                navigate("home");
              }}
            />
          </Suspense>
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
          <a className="skip-link" href="#main-content">
            {ui.skip}
          </a>
          <aside className="desktop-rail">
            <Brand compact onClick={() => navigate("home")} />
            <nav aria-label={copy.navigation}>
              {navItems.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`rail-link ${item.id === "bridge" ? "rail-bridge" : ""} ${route === item.id ? "active" : ""}`}
                  aria-current={route === item.id ? "page" : undefined}
                  title={copy[item.id]}
                  onClick={() => navigate(item.id)}
                >
                  {route === item.id && (
                    <motion.span
                      className="rail-active"
                      layoutId="rail-active"
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 32,
                      }}
                    />
                  )}
                  {item.id === "bridge" ? (
                    <span className="rail-bridge-emblem" aria-hidden="true">
                      <item.icon size={23} />
                      <Mascot pose="guide" />
                    </span>
                  ) : (
                    <item.icon size={23} />
                  )}
                  <span>{copy[item.short]}</span>
                </button>
              ))}
            </nav>
            <div className="rail-bottom">
              {["founder", "moderator"].includes(user.role) && (
                <button
                  type="button"
                  className={`rail-link ${route === "moderation" ? "active" : ""}`}
                  title={copy.moderation}
                  aria-label={copy.moderation}
                  onClick={() => navigate("moderation")}
                >
                  <ShieldCheck size={23} />
                </button>
              )}
              <button
                type="button"
                className={`rail-account ${route === "profile" ? "active" : ""}`}
                aria-label={copy.profile}
                onClick={() => navigate("profile")}
              >
                <span className="avatar">{user.name.slice(0, 1)}</span>
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={copy.logout}
                onClick={logout}
              >
                <LogOut size={19} />
              </button>
            </div>
          </aside>
          <div className="app-main">
            <header className="app-topbar">
              <div className="app-location">
                <div className="mobile-brand">
                  <Brand compact onClick={() => navigate("home")} />
                </div>
                <span>{config?.community_name || "PAY IT FWD"}</span>
                <i>/</i>
                <strong>{copy[route]}</strong>
              </div>
              <div className="topbar-actions">
                <LanguageSwitcher />
                {toggle}
                <button
                  type="button"
                  className="header-timepass"
                  onClick={() => navigate("wallet")}
                  aria-label={`${copy.yourHours}: ${fh(user.available_fh)} FH`}
                >
                  <Mark />
                  <span>
                    <small>{copy.timePass}</small>
                    <strong>
                      {fh(user.available_fh)} <em>FH</em>
                    </strong>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
                <button
                  type="button"
                  className="mobile-account"
                  aria-label={copy.profile}
                  onClick={() => navigate("profile")}
                >
                  <span className="avatar">{user.name.slice(0, 1)}</span>
                </button>
              </div>
            </header>
            <ErrorNotice message={networkError} />
            {user.suspended && (
              <div className="notice error">{copy.restricted}</div>
            )}
            <AnimatePresence mode="wait" initial={false}>
              <motion.main
                id="main-content"
                className={`page-content page-${route}`}
                key={route}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {config?.demo_enabled && <aside className="sample-catalogue-banner">{p("sampleCatalogue")}</aside>}
                <Suspense fallback={<Loading />}>
                  {route === "home" && <HomePage {...shared} />}
                  {route === "explore" && <ExplorePage {...shared} />}
                  {route === "bookings" && <BookingsPage {...shared} />}
                  {route === "wallet" && <WalletPage {...shared} />}
                  {route === "bridge" && <Bridge {...shared} />}
                  {route === "community" && <CommunityPage {...shared} />}
                  {route === "profile" && <ProfilePage {...shared} />}
                  {route === "moderation" && <ModerationPage {...shared} />}
                </Suspense>
              </motion.main>
            </AnimatePresence>
          </div>
          <nav className="bottom-nav" aria-label={copy.mobileNavigation}>
            {mobileNavItems.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`${item.id === "bridge" ? "bottom-bridge" : ""} ${route === item.id ? "active" : ""}`}
                aria-current={route === item.id ? "page" : undefined}
                onClick={() => navigate(item.id)}
              >
                {route === item.id && (
                  <motion.span
                    className="bottom-active"
                    layoutId="bottom-active"
                  />
                )}
                <item.icon size={22} />
                <span>{copy[item.short]}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </MotionConfig>
  );
}
export default function App() {
  return (
    <LocaleProvider>
      <AppSurface />
    </LocaleProvider>
  );
}
