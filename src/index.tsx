import {
  ButtonItem,
  ConfirmModal,
  DropdownItem,
  Field,
  PanelSection,
  PanelSectionRow,
  ProgressBar,
  Router,
  SliderField,
  Spinner,
  ToggleField,
  showModal,
  staticClasses,
} from "@decky/ui";
import { addEventListener, callable, definePlugin, removeEventListener, toaster } from "@decky/api";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaExclamationTriangle,
  FaInfoCircle,
  FaLeaf,
  FaTimesCircle,
} from "react-icons/fa";
import { lang, strings } from "./i18n";
import type { Strings } from "./i18n";

interface Options {
  fsr4: boolean;
  fsr4_model: string;
  fg: string;
  fg_engine?: string;
  proxy: string;
  streamline: boolean;
  mfg_unlocker: boolean;
  reframework: boolean;
  profile_tweaks: boolean;
}

interface ProtonInfo {
  tool: string | null;
  label: string;
  fsr4_ready: boolean;
  level: string;
  hint: string;
}

interface GameProfile {
  title?: string;
  status?: string;
  source?: string;
  inputs?: string[];
  fg_inputs?: string[];
  proxy?: string;
  streamline?: boolean;
  optipatcher?: boolean;
  linux_tested?: boolean;
  anticheat?: boolean;
  ini?: Record<string, Record<string, string>>;
  env?: Record<string, string>;
  launch_args?: string[];
  note?: string;
  wiki_page?: string;
}

interface ProtonDBInfo {
  ok: boolean;
  tier: string | null;
  trending?: string | null;
  best?: string | null;
  total?: number;
}

interface Game {
  appid: string;
  name: string;
  installed: boolean;
  managed: boolean;
  legacy: boolean;
  foreign: boolean;
  outdated: boolean;
  opti: string | null;
  anr: string | null;
  proxy: string | null;
  has_dlss: boolean;
  has_dlssg: boolean;
  has_streamline: boolean;
  has_fsr: boolean;
  has_xess: boolean;
  anticheat: boolean;
  re_engine: boolean;
  has_reframework: boolean;
  proton: ProtonInfo;
  profile: GameProfile | null;
  recommended: Options;
  options: Options;
}

interface ProfilesMeta {
  count: number;
  curated: number;
  wiki_commit: string;
  generated_at: string;
}

interface State {
  ok: boolean;
  error?: string;
  games: Game[];
  settings: { auto_update: boolean; auto_apply: boolean; defaults: Options };
  opti: string | null;
  anr: string | null;
  prev: { opti: string | null; anr: string | null } | null;
  pinned: boolean;
  checked_at?: number;
  ready: boolean;
  profiles?: ProfilesMeta;
  // `latest` is only set when the newest release is ahead of the plugin that is installed.
  plugin?: { current: string; latest: string | null };
}

// The download running in the backend, read from the size of the file being written.
interface Progress {
  active: boolean;
  name?: string;
  done?: number;
  total?: number;
}

interface Result {
  ok: boolean;
  error?: string;
  warning?: string | null;
  launch_options?: string;
  opti?: string;
  anr?: string;
  changed?: boolean;
  updated?: string[];
  skipped?: string[];
}

// The backend answers in the language it was last told, so every state fetch carries it.
const getState = callable<[lang: string], State>("get_state");
const getProgress = callable<[], Progress>("get_progress");
const fetchPlugin = callable<
  [],
  { ok: boolean; error?: string; path?: string; version?: string; sha256?: string }
>("fetch_plugin");
const getProtonDB = callable<[appid: string], ProtonDBInfo>("get_protondb");
const checkUpdate = callable<[], Result>("check_update");
const rollback = callable<[], Result>("rollback");
const saveSettings = callable<[patch: Record<string, unknown>], { ok?: boolean; error?: string }>("save_settings");
const install = callable<[appid: string, options: Options, launch: string], Result>("install");
const uninstall = callable<[appid: string, launch: string], Result>("uninstall");

// Frame generation is a scale, so it gets the same notched slider Steam uses for the frame limit: off, whatever the
// game's own menu asks for, then the forced multipliers. The stored value is the stop's name, not its position.
const FG_STOPS = ["off", "game", "1", "2", "3", "4", "5"];

const fgNotches = (L: Strings) =>
  [L.fgNotchOff, L.fgNotchGame, "2X", "3X", "4X", "5X", "6X"].map((label, i) => ({
    notchIndex: i,
    label,
    value: i,
  }));

// Who generates the frames. ANR stands in for the game's DLSS-G; the other two are MFG Unlocker's routes, and
// choosing one installs it. Records from before the choice existed have no engine and mean ANR.
const engineChoices = (L: Strings) => [
  { data: "anr", label: "Apex (ANR FG)" },
  { data: "xefg", label: "XeMFG (MFG Unlocker)" },
  { data: "dlssg", label: L.engineDlssg },
];

const engineOf = (o: Options) => (o.fg_engine === "xefg" || o.fg_engine === "dlssg" ? o.fg_engine : "anr");

const modelChoices = (L: Strings) => [
  { data: "auto", label: L.modelAuto },
  { data: "0", label: "FP8 (RDNA 4)" },
  { data: "1", label: "INT8" },
  { data: "2", label: "INT8 RDNA 2" },
  { data: "3", label: L.modelLite },
];

const proxyChoices = (L: Strings) => [
  { data: "auto", label: L.proxyAuto },
  { data: "dxgi.dll", label: L.proxyDxgi },
  { data: "winmm.dll", label: L.proxyWinmm },
  { data: "version.dll", label: L.proxyVersion },
];

// ProtonDB's tiers are its own names and stay as they are; only "pending" is a word.
const PROTONDB_TIERS: Record<string, string> = {
  platinum: "Platinum",
  gold: "Gold",
  silver: "Silver",
  bronze: "Bronze",
  borked: "Borked",
  native: "Native",
};

// Steam only hands out an app's launch options through the details callback.
// null means "could not read them", which is not the same as "the game has none".
function readLaunchOptions(appid: number): Promise<string | null> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (value: string | null) => {
      if (done) return;
      done = true;
      resolve(value);
    };
    try {
      const reg = (window as any).SteamClient.Apps.RegisterForAppDetails(appid, (details: any) => {
        finish(details?.strLaunchOptions ?? "");
        setTimeout(() => reg?.unregister?.(), 0);
      });
      setTimeout(() => {
        reg?.unregister?.();
        finish(null);
      }, 2500);
    } catch {
      finish(null);
    }
  });
}

// Writing back a merge made from an unread value would erase whatever the user had there, so one retry, then give up.
async function currentLaunchOptions(appid: number): Promise<string | null> {
  return (await readLaunchOptions(appid)) ?? (await readLaunchOptions(appid));
}

function setLaunchOptions(appid: number, value: string) {
  (window as any).SteamClient.Apps.SetAppLaunchOptions(appid, value);
}

function notify(title: string, body: string) {
  toaster.toast({ title, body });
}

// The quick access menu unmounts this panel whenever a dropdown or another view takes over,
// so what the user picked lives here, outside the component, and survives the remount.
// The app the user is looking at: the library page open behind the menu, else the running game.
function contextApp(): string | null {
  try {
    const path: string =
      (Router as any).WindowStore?.GamepadUIMainWindowInstance?.m_history?.location?.pathname ?? "";
    const page = path.match(/\/library\/app\/(\d+)/);
    if (page) return page[1];
  } catch {
    // Steam's internals moved: fall through to the running game
  }
  try {
    const running = (Router as any).MainRunningApp?.appid;
    if (running) return String(running);
  } catch {
    // no running app information
  }
  return null;
}

type BusyKind = "download" | "check" | "rollback" | "install" | "uninstall" | "selfupdate";

// It also outlives the panel on purpose: an install keeps running when the menu closes or a confirmation takes the
// screen, and the panel that comes back has to find the same busy button and the same progress.
const ui: {
  selected: string | null;
  context: string | null | undefined;
  edits: Record<string, Options>;
  protondb: Record<string, ProtonDBInfo>;
  state: State | null;
  busy: { kind: BusyKind; label: string } | null;
  progress: Progress | null;
  advanced: boolean;
  covers: Record<string, string>;
} = {
  context: undefined,
  selected: null,
  edits: {},
  protondb: {},
  state: null,
  busy: null,
  progress: null,
  advanced: false,
  covers: {},
};

const mounted = new Set<() => void>();

function update(patch: Partial<typeof ui>) {
  Object.assign(ui, patch);
  mounted.forEach((redraw) => redraw());
}

function useUi() {
  const [, tick] = useState(0);
  useEffect(() => {
    const redraw = () => tick((n) => n + 1);
    mounted.add(redraw);
    return () => {
      mounted.delete(redraw);
    };
  }, []);
}

async function refresh() {
  let s: State;
  try {
    s = await getState(lang());
  } catch (e) {
    // The backend did not answer at all: show it with a way back instead of spinning forever.
    s = { ok: false, error: String(e) } as State;
  }
  update({ state: s });
  if (!s.ok || !s.games.length) return;
  // The game in front of the user wins once, when it changes; after that a manual pick stays.
  const context = contextApp();
  if (context !== ui.context) {
    ui.context = context;
    if (context && s.games.some((g) => g.appid === context)) {
      update({ selected: context });
      return;
    }
  }
  if (!s.games.some((g) => g.appid === ui.selected)) {
    update({ selected: (s.games.find((g) => g.managed) ?? s.games[0]).appid });
  }
}

// Steam's own answer for an app's header art, in the order it tries them itself: custom art, the copy cached on
// disk (works offline), then the CDN. Empty when Steam's internals moved; the panel just goes without a cover.
function headerImages(appid: string): string[] {
  try {
    const w = window as any;
    const overview = w.appStore?.GetAppOverviewByAppID?.(Number(appid));
    if (!overview) return [];
    const urls: unknown[] = w.appDetailsStore?.GetHeaderImages?.(overview) ?? [];
    return urls
      .filter((u): u is string => typeof u === "string" && u.length > 0)
      .map((u) => new URL(u, window.location.origin).href);
  } catch {
    return [];
  }
}

// Older records leave out the newer keys; both sides are read the way the controls read them.
function optionsKey(o: Options): string {
  return JSON.stringify([
    Boolean(o.fsr4),
    o.fsr4_model ?? "auto",
    String(o.fg),
    engineOf(o),
    o.proxy ?? "auto",
    Boolean(o.streamline),
    Boolean(o.mfg_unlocker),
    Boolean(o.reframework),
    o.profile_tweaks !== false,
  ]);
}

function summarizeDetected(g: Game, L: Strings): string {
  const tags: string[] = [];
  if (g.has_dlss) tags.push("DLSS");
  if (g.has_dlssg) tags.push("DLSS-G");
  if (g.has_streamline) tags.push("Streamline");
  if (g.has_fsr) tags.push("FSR");
  if (g.has_xess) tags.push("XeSS");
  if (g.re_engine) tags.push("RE Engine");
  return tags.length ? tags.join(" · ") : L.noUpscaler;
}

// File names, variables and ini keys: the same in every language.
function summarizeProfileTweaks(p: GameProfile | null): string {
  if (!p) return "";
  const parts: string[] = [];
  if (p.proxy) parts.push("proxy " + p.proxy);
  if (p.streamline) parts.push("Streamline");
  if (p.env) {
    for (const [k, v] of Object.entries(p.env)) parts.push(`${k}=${v}`);
  }
  if (p.launch_args?.length) parts.push(p.launch_args.join(" "));
  if (p.ini) {
    for (const [sec, kv] of Object.entries(p.ini)) {
      for (const [k, v] of Object.entries(kv)) parts.push(`[${sec}] ${k}=${v}`);
    }
  }
  return parts.join(" · ");
}

function hasExtraTweaks(p: GameProfile | null): boolean {
  if (!p) return false;
  return Boolean(
    (p.ini && Object.keys(p.ini).length > 0) ||
      (p.env && Object.keys(p.env).length > 0) ||
      (p.launch_args && p.launch_args.length > 0)
  );
}

function formatChecked(L: Strings, ts?: number): string | undefined {
  if (!ts) return undefined;
  const when = new Date(ts * 1000).toLocaleString(L.locale, {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  return L.lastCheck(when);
}

// Meaning never rides on colour alone: every toned value also carries a word and an icon.
const TONE = { ok: "#5ec269", warn: "#f0b232", bad: "#f0625b" } as const;
type Tone = keyof typeof TONE | "plain";

const TONE_ICON: Record<Tone, ReactNode> = {
  ok: <FaCheckCircle />,
  warn: <FaExclamationTriangle />,
  bad: <FaTimesCircle />,
  plain: null,
};

function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontWeight: 600,
        textAlign: "right",
        color: tone === "plain" ? undefined : TONE[tone],
      }}
    >
      {TONE_ICON[tone]}
      {children}
    </span>
  );
}

// A row's name on the left and its verdict on the right, inside the label itself. As a child of the Field the verdict
// takes a column of its own and squeezes the description under the name into a third of the panel.
function Heading({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span style={{ display: "flex", flex: 1, flexWrap: "wrap", alignItems: "center", columnGap: 12, rowGap: 2 }}>
      <span>{text}</span>
      <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center" }}>{children}</span>
    </span>
  );
}

// The selected game's header art, the way its library page opens. The frame holds its place while the image
// arrives; a game with no art at all gets no frame.
function Cover({ appid }: { appid: string }) {
  const urls = useMemo(() => headerImages(appid), [appid]);
  const known = ui.covers[appid];
  const [at, setAt] = useState(() => Math.max(0, urls.indexOf(known)));
  const [shown, setShown] = useState(Boolean(known) && urls.includes(known));
  if (at >= urls.length) return null;
  return (
    <PanelSectionRow>
      <div
        style={{
          aspectRatio: "460 / 215",
          margin: "0 0 4px",
          borderRadius: 3,
          overflow: "hidden",
          background: "rgba(255, 255, 255, 0.06)",
        }}
      >
        <img
          src={urls[at]}
          alt=""
          draggable={false}
          onLoad={() => {
            ui.covers[appid] = urls[at];
            setShown(true);
          }}
          onError={() => setAt(at + 1)}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: shown ? 1 : 0,
            transition: "opacity 180ms ease-out",
          }}
        />
      </div>
    </PanelSectionRow>
  );
}

function megabytes(L: Strings, bytes: number, fine: boolean): string {
  return (bytes / 1048576).toLocaleString(L.locale, { maximumFractionDigits: fine ? 1 : 0 });
}

function progressAmount(L: Strings, p: Progress): string {
  const done = p.done ?? 0;
  const total = p.total ?? 0;
  // Small packages move in tenths, or the text would sit at "0 of 4 MB" for most of the download.
  const fine = (total || done) < 20 * 1048576;
  return total > 0
    ? L.progressOf(megabytes(L, Math.min(done, total), fine), megabytes(L, total, fine))
    : L.progressSome(megabytes(L, done, fine));
}

// What is downloading and how far, over Steam's own bar. Steam's ready-made "bar with info" row is built for the
// wide settings pages: in this menu it keeps a label column and pushes the bar past the panel's edge.
function DownloadBar({ L, progress }: { L: Strings; progress: Progress }) {
  const total = progress.total ?? 0;
  return (
    <PanelSectionRow>
      <div style={{ padding: "10px 0 14px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 6,
            // the size and colour Steam gives a row's description
            fontSize: 12,
            lineHeight: "16px",
            color: "#b8bcbf",
          }}
        >
          <span style={{ overflowWrap: "anywhere" }}>{progress.name}</span>
          <span style={{ whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
            {progressAmount(L, progress)}
          </span>
        </div>
        <ProgressBar
          indeterminate={!total}
          nProgress={total ? Math.min(100, ((progress.done ?? 0) / total) * 100) : 0}
          nTransitionSec={0.5}
        />
      </div>
    </PanelSectionRow>
  );
}

// One fact per line: ini keys and environment variables are long and must wrap instead of pushing the panel wide.
function Lines({ items }: { items: (string | null | undefined | false)[] }) {
  const lines = items.filter(Boolean) as string[];
  if (!lines.length) return null;
  return (
    <>
      {lines.map((line, i) => (
        <div key={i} style={{ overflowWrap: "anywhere", marginTop: i ? 4 : 0 }}>
          {line}
        </div>
      ))}
    </>
  );
}

function Working({ text }: { text: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <Spinner style={{ width: 16, height: 16 }} />
      {text}
    </span>
  );
}

const WARN_ICON = <FaExclamationTriangle style={{ color: TONE.warn }} />;

// Touch and the A button can both reach a row's handler for one press; the second one is dropped.
let lastToggle = 0;
function toggleAdvanced() {
  const now = Date.now();
  if (now - lastToggle < 250) return;
  lastToggle = now;
  update({ advanced: !ui.advanced });
}

function Content() {
  const L = strings();
  useUi();
  const { state, busy, selected, edits, progress } = ui;
  const pdbMap = ui.protondb;

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (!selected || ui.protondb[selected]) return;
    let alive = true;
    getProtonDB(selected)
      .then((info) => {
        if (alive && info) update({ protondb: { ...ui.protondb, [selected]: info } });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [selected]);

  // While something runs, ask the backend twice a second whether a download is in flight. A backend older than
  // this panel has no such call: the bar simply never shows.
  const working = busy?.kind;
  useEffect(() => {
    if (!working) return;
    let alive = true;
    const poll = () =>
      getProgress()
        .then((p) => {
          if (alive && ui.busy) update({ progress: p });
        })
        .catch(() => {});
    poll();
    const timer = setInterval(poll, 500);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [working]);

  if (!state) {
    return (
      <PanelSection>
        <PanelSectionRow>
          <div style={{ display: "flex", justifyContent: "center", padding: "12px 0" }}>
            <Spinner style={{ width: 24, height: 24 }} />
          </div>
        </PanelSectionRow>
      </PanelSection>
    );
  }
  if (!state.ok) {
    return (
      <PanelSection>
        <PanelSectionRow>
          <Field label={L.loadFailed} icon={WARN_ICON} description={<Lines items={[state.error ?? L.noAnswer]} />} />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => refresh()}>
            {L.retry}
          </ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  const game = state.games.find((g) => g.appid === selected) ?? null;
  const opts: Options | null = game ? edits[game.appid] ?? game.options : null;
  const pdb: ProtonDBInfo | null = game ? pdbMap[game.appid] ?? null : null;
  const dirty = Boolean(game && opts && optionsKey(opts) !== optionsKey(game.options));
  const setOpt = (patch: Partial<Options>) => {
    if (game && opts) update({ edits: { ...ui.edits, [game.appid]: { ...opts, ...patch } } });
  };
  const dropEdits = (appid: string) => {
    const next = { ...ui.edits };
    delete next[appid];
    update({ edits: next });
  };

  const run = async (kind: BusyKind, label: string, work: () => Promise<void>) => {
    if (ui.busy) return;
    update({ busy: { kind, label }, progress: null });
    try {
      await work();
    } catch (e) {
      notify("GreenScaler", L.failed + ": " + String(e));
    } finally {
      update({ busy: null, progress: null });
      await refresh();
    }
  };
  // Only the button that started the work says so; the others just wait.
  const face = (kind: BusyKind, idle: string) => (busy?.kind === kind ? <Working text={busy.label} /> : idle);
  // And only under that button does the download show, once the backend reports one.
  const bar = (kind: BusyKind) =>
    busy?.kind === kind && progress?.active ? <DownloadBar L={L} progress={progress} /> : null;

  const onCheck = (kind: "download" | "check") =>
    run(kind, kind === "download" ? L.downloading : L.checking, async () => {
      const r = await checkUpdate();
      if (!r.ok) return notify("GreenScaler", r.error ?? L.failed);
      const pair = r.opti + " + ANR " + r.anr;
      notify(
        "GreenScaler",
        (r.changed ? L.newVersions(pair) : L.alreadyLatest(pair)) +
          (r.updated?.length ? L.updatedIn(r.updated.join(", ")) : "") +
          (r.skipped?.length ? L.skipped(r.skipped.join("; ")) : "")
      );
    });

  const onRollback = () =>
    run("rollback", L.rollingBack, async () => {
      const r = await rollback();
      if (!r.ok) return notify("GreenScaler", r.error ?? L.failed);
      notify("GreenScaler", L.rolledBack(r.opti + " + ANR " + r.anr));
    });

  // The plugin folder belongs to Decky, so Decky does the swap: the backend downloads the release and checks it,
  // and Decky's own installer takes that file, asks the user, replaces the plugin and loads the new one.
  const onSelfUpdate = () =>
    run("selfupdate", L.selfDownloading, async () => {
      const r = await fetchPlugin();
      if (!r.ok || !r.path) return notify("GreenScaler", r.error ?? L.failed);
      try {
        // 2 is Decky's "update" install type, which only changes the wording of its prompt.
        await (window as any).DeckyBackend.call(
          "utilities/install_plugin",
          "file://" + r.path,
          "GreenScaler",
          r.version,
          r.sha256,
          2
        );
      } catch {
        notify("GreenScaler", L.selfManual);
      }
    });

  const onAutoUpdate = async (v: boolean) => {
    // The switch answers at once; the refresh below puts back the stored value if saving failed.
    update({ state: { ...state, settings: { ...state.settings, auto_update: v, auto_apply: v } } });
    try {
      const r = await saveSettings({ auto_update: v, auto_apply: v });
      if (r?.ok === false) notify("GreenScaler", L.settingNotSaved + ": " + (r.error ?? L.unknownError));
    } catch (e) {
      notify("GreenScaler", L.settingNotSaved + ": " + String(e));
    }
    refresh();
  };

  const applyLabel = (g: Game, changed: boolean) => {
    if (!g.installed) return L.btnInstall;
    if (g.legacy) return L.btnConvert;
    if (changed) return L.btnApply;
    return g.outdated ? L.btnUpdateGame : L.btnReapply;
  };

  const onLoadRecommended = () => {
    if (!game) return;
    update({ edits: { ...ui.edits, [game.appid]: { ...game.recommended } } });
    const changes = optionsKey(game.recommended) !== optionsKey(game.options);
    notify(
      game.name,
      game.installed && !changes
        ? L.alreadyRecommended
        : L.recommendedLoaded(summarizeProfileTweaks(game.profile), applyLabel(game, changes))
    );
  };

  const onInstall = () =>
    run("install", game?.installed ? L.applying : L.installing, async () => {
      if (!game || !opts) return;
      const appid = Number(game.appid);
      const launch = await currentLaunchOptions(appid);
      if (launch === null) return notify(game.name, L.launchUnread);
      const r = await install(game.appid, opts, launch);
      if (!r.ok) return notify(game.name, r.error ?? L.failed);
      setLaunchOptions(appid, r.launch_options ?? "");
      dropEdits(game.appid);
      notify(game.name, L.installedToast(r.opti ?? "", r.anr ?? "") + (r.warning ? L.warning(r.warning) : ""));
    });

  const onUninstall = () =>
    run("uninstall", L.removing, async () => {
      if (!game) return;
      const appid = Number(game.appid);
      const launch = await currentLaunchOptions(appid);
      if (launch === null) return notify(game.name, L.launchUnread);
      const r = await uninstall(game.appid, launch);
      if (!r.ok) return notify(game.name, r.error ?? L.failed);
      setLaunchOptions(appid, r.launch_options ?? "");
      notify(game.name, L.removedToast);
    });

  // Removing rewrites the game folder and its launch options, so it asks first, in Steam's own dialog.
  const askUninstall = () => {
    if (!game) return;
    showModal(
      <ConfirmModal
        strTitle={L.removeTitle(game.name)}
        strDescription={L.removeDetail}
        strOKButtonText={L.removeConfirm}
        strCancelButtonText={L.cancel}
        bDestructiveWarning
        onOK={onUninstall}
      />
    );
  };

  // What the collapsed "Advanced" row is hiding that is not at its default.
  const advancedOn = opts
    ? [
        (opts.proxy ?? "auto") !== "auto" && opts.proxy,
        opts.streamline && "Streamline SDK",
        engineOf(opts) === "anr" && opts.mfg_unlocker && "MFG Unlocker",
        hasExtraTweaks(game?.profile ?? null) && opts.profile_tweaks === false && L.advancedTweaksOff,
      ].filter(Boolean)
    : [];

  const status = (g: Game): { tone: Tone; value: string; detail?: string } => {
    if (g.foreign) return { tone: "warn", value: L.stForeign, detail: L.stForeignDetail };
    if (!g.installed) return { tone: "plain", value: L.stNotInstalled };
    if (g.legacy) return { tone: "warn", value: L.stLegacy, detail: L.stLegacyDetail(L.btnConvert) };
    const detail = "OptiScaler " + g.opti + " + ANR " + g.anr + (g.proxy ? " · " + g.proxy : "");
    return g.outdated ? { tone: "warn", value: L.stOutdated, detail } : { tone: "ok", value: L.stInstalled, detail };
  };

  const profileStatus = (p: GameProfile): { tone: Tone; value: string } => {
    if (p.status === "broken") return { tone: "bad", value: L.profBroken };
    if (p.status === "partial") return { tone: "warn", value: L.profPartial };
    return { tone: "ok", value: L.profOk };
  };

  const tierKey = pdb?.ok && pdb.tier ? pdb.tier.toLowerCase() : null;
  const protonTier = tierKey ? (tierKey === "pending" ? L.tierPending : PROTONDB_TIERS[tierKey] ?? pdb?.tier) : null;
  const st = game ? status(game) : null;
  const prof = game?.profile ? profileStatus(game.profile) : null;

  return (
    <>
      {state.plugin?.latest && (
        <PanelSection>
          <PanelSectionRow>
            <Field
              label={L.pluginNew(state.plugin.latest)}
              icon={<FaInfoCircle />}
              bottomSeparator="none"
              description={L.selfHint}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <ButtonItem layout="below" disabled={!!busy} onClick={onSelfUpdate}>
              {face("selfupdate", L.btnSelfUpdate)}
            </ButtonItem>
          </PanelSectionRow>
          {bar("selfupdate")}
        </PanelSection>
      )}
      <PanelSection>
        {state.games.length === 0 && (
          <PanelSectionRow>
            <Field label={L.noGames} description={L.noGamesDetail} />
          </PanelSectionRow>
        )}
        {game && opts && st && (
          <>
            <Cover key={game.appid} appid={game.appid} />
            <PanelSectionRow>
              <DropdownItem
                label={L.game}
                menuLabel={L.game}
                layout="below"
                rgOptions={state.games.map((g) => ({ data: g.appid, label: g.name }))}
                selectedOption={game.appid}
                onChange={(o) => update({ selected: o.data })}
              />
            </PanelSectionRow>
            <PanelSectionRow>
              <Field
                label={
                  <Heading text={L.state}>
                    <Tag tone={st.tone}>{st.value}</Tag>
                  </Heading>
                }
                bottomSeparator="none"
                description={st.detail ? <Lines items={[st.detail]} /> : undefined}
              />
            </PanelSectionRow>
            <PanelSectionRow>
              <Field label={L.detected} bottomSeparator="none" description={summarizeDetected(game, L)} />
            </PanelSectionRow>
            <PanelSectionRow>
              <Field
                label="Proton"
                icon={game.proton.level === "warn" && opts.fsr4 ? WARN_ICON : undefined}
                description={
                  <Lines
                    items={[game.proton.label + (protonTier ? " · ProtonDB: " + protonTier : ""), game.proton.hint]}
                  />
                }
              />
            </PanelSectionRow>
            {game.profile && prof && (
              <>
                <PanelSectionRow>
                  <Field
                    label={
                      <Heading text={L.wiki}>
                        <Tag tone={prof.tone}>{prof.value}</Tag>
                      </Heading>
                    }
                    bottomSeparator="none"
                    description={
                      <Lines
                        items={[
                          [game.profile.linux_tested && L.linuxTested, game.profile.optipatcher && "OptiPatcher"]
                            .filter(Boolean)
                            .join(" · "),
                          game.profile.inputs?.length ? L.inputs(game.profile.inputs.join(", ")) : "",
                          summarizeProfileTweaks(game.profile) ? L.tweaks(summarizeProfileTweaks(game.profile)) : "",
                          game.profile.note,
                        ]}
                      />
                    }
                  />
                </PanelSectionRow>
                <PanelSectionRow>
                  <ButtonItem layout="below" disabled={!!busy} onClick={onLoadRecommended}>
                    {L.loadRecommended}
                  </ButtonItem>
                </PanelSectionRow>
              </>
            )}
            {!game.has_dlssg && !game.profile?.streamline && (
              <PanelSectionRow>
                <Field label={L.noDlssg} icon={<FaInfoCircle />} description={L.noDlssgDetail} />
              </PanelSectionRow>
            )}
            {game.anticheat && (
              <PanelSectionRow>
                <Field label={L.anticheat} icon={WARN_ICON} description={L.anticheatDetail} />
              </PanelSectionRow>
            )}
          </>
        )}
      </PanelSection>

      {game && opts && (
        <PanelSection title={L.options}>
          <PanelSectionRow>
            <ToggleField
              label="FSR 4"
              description={L.fsr4Desc}
              checked={opts.fsr4}
              onChange={(v) => setOpt({ fsr4: v })}
            />
          </PanelSectionRow>
          {opts.fsr4 && (
            <PanelSectionRow>
              <DropdownItem
                label={L.fsr4Model}
                menuLabel={L.fsr4Model}
                layout="below"
                rgOptions={modelChoices(L)}
                selectedOption={opts.fsr4_model}
                onChange={(o) => setOpt({ fsr4_model: o.data })}
              />
            </PanelSectionRow>
          )}
          <PanelSectionRow>
            <DropdownItem
              label={L.fgEngine}
              menuLabel={L.fgEngine}
              description={
                engineOf(opts) === "xefg"
                  ? L.engineXefgDesc
                  : engineOf(opts) === "dlssg"
                    ? L.engineDlssgDesc
                    : L.engineAnrDesc
              }
              layout="below"
              rgOptions={engineChoices(L)}
              selectedOption={engineOf(opts)}
              onChange={(o) => setOpt({ fg_engine: o.data })}
            />
          </PanelSectionRow>
          <PanelSectionRow>
            <SliderField
              label={L.fg}
              description={<Lines items={[String(opts.fg) === "game" && L.fgGame, L.fgDesc]} />}
              value={Math.max(0, FG_STOPS.indexOf(String(opts.fg)))}
              min={0}
              max={FG_STOPS.length - 1}
              step={1}
              notchCount={FG_STOPS.length}
              notchLabels={fgNotches(L)}
              notchTicksVisible
              showValue={false}
              onChange={(i) => setOpt({ fg: FG_STOPS[i] ?? "off" })}
            />
          </PanelSectionRow>
          {game.re_engine && (
            <PanelSectionRow>
              <ToggleField
                label="REFramework (nightly)"
                description={game.has_reframework && !game.installed ? L.refExisting : L.refNeeded}
                checked={opts.reframework}
                onChange={(v) => setOpt({ reframework: v })}
              />
            </PanelSectionRow>
          )}
          <PanelSectionRow>
            <Field
              label={<Heading text={L.advanced}>{ui.advanced ? <FaChevronUp /> : <FaChevronDown />}</Heading>}
              description={
                ui.advanced ? undefined : (
                  <Lines
                    items={[
                      "Proxy DLL · Streamline SDK · MFG Unlocker",
                      advancedOn.length > 0 && L.advancedActive(advancedOn.join(", ")),
                    ]}
                  />
                )
              }
              bottomSeparator={ui.advanced ? "none" : "standard"}
              focusable
              highlightOnFocus
              onActivate={toggleAdvanced}
              onClick={toggleAdvanced}
            />
          </PanelSectionRow>
          {ui.advanced && (
            <>
              <PanelSectionRow>
                <DropdownItem
                  label="Proxy DLL"
                  menuLabel="Proxy DLL"
                  description={L.proxyDesc}
                  layout="below"
                  rgOptions={proxyChoices(L)}
                  selectedOption={opts.proxy ?? "auto"}
                  onChange={(o) => setOpt({ proxy: o.data })}
                />
              </PanelSectionRow>
              <PanelSectionRow>
                <ToggleField
                  label={L.streamline}
                  description={L.streamlineDesc}
                  checked={Boolean(opts.streamline)}
                  onChange={(v) => setOpt({ streamline: v })}
                />
              </PanelSectionRow>
              {engineOf(opts) === "anr" && (
                <PanelSectionRow>
                  <ToggleField
                    label={L.mfg}
                    description={L.mfgDesc}
                    checked={Boolean(opts.mfg_unlocker)}
                    onChange={(v) => setOpt({ mfg_unlocker: v })}
                  />
                </PanelSectionRow>
              )}
              {hasExtraTweaks(game.profile) && (
                <PanelSectionRow>
                  <ToggleField
                    label={L.profileTweaks}
                    description={<Lines items={[summarizeProfileTweaks(game.profile)]} />}
                    checked={opts.profile_tweaks !== false}
                    onChange={(v) => setOpt({ profile_tweaks: v })}
                  />
                </PanelSectionRow>
              )}
            </>
          )}
          {state.ready ? (
            <PanelSectionRow>
              <ButtonItem
                layout="below"
                disabled={!!busy || game.foreign}
                description={game.foreign ? L.foreignHint : dirty && game.installed ? L.dirtyHint : undefined}
                onClick={onInstall}
              >
                {face("install", applyLabel(game, dirty))}
              </ButtonItem>
            </PanelSectionRow>
          ) : (
            <PanelSectionRow>
              <ButtonItem
                layout="below"
                disabled={!!busy}
                description={L.downloadHint}
                onClick={() => onCheck("download")}
              >
                {face("download", L.btnDownload)}
              </ButtonItem>
            </PanelSectionRow>
          )}
          {bar("install")}
          {bar("download")}
          {dirty && (
            <PanelSectionRow>
              <ButtonItem layout="below" disabled={!!busy} onClick={() => dropEdits(game.appid)}>
                {L.btnDiscard}
              </ButtonItem>
            </PanelSectionRow>
          )}
          {game.installed && (
            <PanelSectionRow>
              <ButtonItem layout="below" disabled={!!busy} onClick={askUninstall}>
                {face("uninstall", L.btnRemove)}
              </ButtonItem>
            </PanelSectionRow>
          )}
        </PanelSection>
      )}

      <PanelSection title={L.versions}>
        {state.plugin?.current && (
          <PanelSectionRow>
            <Field label="GreenScaler" bottomSeparator="none" description={state.plugin.current} />
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <Field
            label="OptiScaler nightly"
            bottomSeparator="none"
            description={state.ready ? state.opti : L.notDownloaded}
          />
        </PanelSectionRow>
        <PanelSectionRow>
          <Field
            label="ANR FG (add-on)"
            bottomSeparator={state.profiles ? "none" : "standard"}
            description={state.ready ? state.anr : L.notDownloaded}
          />
        </PanelSectionRow>
        {state.profiles && (
          <PanelSectionRow>
            <Field label={L.wikiBase} description={L.wikiBaseCount(state.profiles.count, state.profiles.curated)} />
          </PanelSectionRow>
        )}
        {state.pinned && (
          <PanelSectionRow>
            <Field label={L.pinned} icon={<FaInfoCircle />} description={L.pinnedDetail} />
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <ButtonItem
            layout="below"
            disabled={!!busy}
            description={formatChecked(L, state.checked_at)}
            onClick={() => onCheck("check")}
          >
            {face("check", L.btnCheck)}
          </ButtonItem>
        </PanelSectionRow>
        {bar("check")}
        {state.prev?.opti && (
          <PanelSectionRow>
            <ButtonItem layout="below" disabled={!!busy} onClick={onRollback}>
              {face("rollback", L.btnRollback)}
            </ButtonItem>
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <ToggleField
            label={L.autoUpdate}
            description={L.autoUpdateDesc}
            checked={state.settings.auto_update}
            onChange={onAutoUpdate}
          />
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

export default definePlugin(() => {
  const listener = addEventListener<[version: string, games: string[]]>("gs_updated", (version, games) => {
    notify("GreenScaler", strings().autoApplied(version, games.join(", ")));
  });

  const pluginListener = addEventListener<[version: string]>("gs_plugin_update", (version) => {
    notify("GreenScaler", strings().pluginToast(version));
  });

  return {
    name: "GreenScaler",
    titleView: <div className={staticClasses.Title}>GreenScaler</div>,
    content: <Content />,
    icon: <FaLeaf />,
    onDismount() {
      removeEventListener("gs_updated", listener);
      removeEventListener("gs_plugin_update", pluginListener);
    },
  };
});
