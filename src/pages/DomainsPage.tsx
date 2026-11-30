import { useEffect, useState } from "react";
import { DOMAINS, DOMAIN_GROUPS, type DomainItem } from "@/lib/data";
import { useLanguage } from "@/contexts/AppContext";
import {
  Globe,
  Server,
  ArrowUpRight,
  CalendarDays,
  CalendarClock,
  Hourglass,
} from "lucide-react";

// 每张卡片的主题色（按索引循环）
const cardThemes = [
  {
    iconBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    bar: "from-blue-500 via-cyan-400 to-blue-400",
    hoverRing: "hover:ring-blue-400/60",
    glow: "bg-blue-500/10",
    numBg: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    bar: "from-emerald-500 via-teal-400 to-emerald-400",
    hoverRing: "hover:ring-emerald-400/60",
    glow: "bg-emerald-500/10",
    numBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    iconBg: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    bar: "from-purple-500 via-fuchsia-400 to-purple-400",
    hoverRing: "hover:ring-purple-400/60",
    glow: "bg-purple-500/10",
    numBg: "bg-purple-500/10 text-purple-700 dark:text-purple-300",
  },
  {
    iconBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    bar: "from-orange-500 via-amber-400 to-orange-400",
    hoverRing: "hover:ring-orange-400/60",
    glow: "bg-orange-500/10",
    numBg: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  {
    iconBg: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
    bar: "from-pink-500 via-rose-400 to-pink-400",
    hoverRing: "hover:ring-pink-400/60",
    glow: "bg-pink-500/10",
    numBg: "bg-pink-500/10 text-pink-700 dark:text-pink-300",
  },
  {
    iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    bar: "from-cyan-500 via-sky-400 to-cyan-400",
    hoverRing: "hover:ring-cyan-400/60",
    glow: "bg-cyan-500/10",
    numBg: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  },
];

interface Validity {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progress: number; // 有效期已过去的百分比 0-100
  expired: boolean;
}

function getValidity(
  registeredAt: string | undefined,
  expiresAt: string,
  now: number,
): Validity {
  const exp = new Date(expiresAt).getTime();
  const diff = exp - now;
  const expired = diff <= 0;

  let progress = 100;
  if (registeredAt) {
    const reg = new Date(registeredAt).getTime();
    const total = exp - reg;
    if (total > 0) {
      progress = Math.max(0, Math.min(100, ((now - reg) / total) * 100));
    }
  }

  return {
    days: expired ? 0 : Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: expired
      ? 0
      : Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: expired ? 0 : Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: expired ? 0 : Math.floor((diff % (1000 * 60)) / 1000),
    progress,
    expired,
  };
}

// 数字翻动单元：值变化时通过 key 重新挂载，触发翻牌动画
function FlipNumber({ value, padded }: { value: number; padded: boolean }) {
  const text = padded ? String(value).padStart(2, "0") : String(value);
  return (
    <span className="relative inline-block h-[1.1em] overflow-hidden align-bottom font-mono font-bold tabular-nums leading-none">
      <span key={text} className="digit-flip inline-block">
        {text}
      </span>
    </span>
  );
}

export default function DomainsPage() {
  const { t, language } = useLanguage();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getDesc = (domain: DomainItem) =>
    t(`domains.desc.${domain.descKey}`) || domain.desc;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return language === "en"
      ? d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const total = DOMAINS.length;
  const groupCount = DOMAIN_GROUPS.filter((g) =>
    DOMAINS.some((d) => d.group === g.id),
  ).length;

  // 域名主体与前缀（如 blog.mrcwoods.com → 前缀 blog，主体 mrcwoods.com）
  const splitName = (name: string) => {
    const parts = name.split(".");
    if (parts.length > 2)
      return { sub: parts.slice(0, -2).join("."), root: parts.slice(-2).join(".") };
    return { sub: "", root: name };
  };

  const timeUnits = language === "en" ? ["D", "H", "M", "S"] : ["天", "时", "分", "秒"];

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8 max-w-6xl mx-auto space-y-16 animate-in fade-in slide-in-from-bottom-10 duration-700">
      {/* 页面标题 */}
      <div className="text-center space-y-4 mt-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 via-emerald-500/20 to-purple-500/20 border border-blue-500/20 mb-2 shadow-lg">
          <Globe size={32} className="text-primary" />
        </div>
        <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-emerald-600 to-purple-600 dark:from-blue-400 dark:via-emerald-400 dark:to-purple-400 bg-clip-text text-transparent">
          {t("domains.title")}
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          {t("domains.subtitle")}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Globe size={14} /> {total} {t("domains.count")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Server size={14} /> {groupCount} {t("domains.groups")}
          </span>
        </div>
      </div>

      {/* 按根域分组展示 */}
      <div className="space-y-14">
        {DOMAIN_GROUPS.map((group) => {
          const items = DOMAINS.filter((d) => d.group === group.id);
          if (items.length === 0) return null;

          return (
            <section key={group.id} className="space-y-6">
              {/* 分组标题（该组有多个域名时才显示，避免与唯一域名卡片重复） */}
              {items.length > 1 && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-foreground/5 text-foreground/70 ring-1 ring-foreground/10">
                    <Server size={20} />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                      {group.domain === "other"
                        ? t("domains.otherGroup")
                        : group.domain}
                      <span className="text-sm font-normal text-muted-foreground">
                        ({items.length})
                      </span>
                    </h2>
                    <div className="mt-1 h-0.5 w-16 rounded-full bg-gradient-to-r from-foreground/40 to-foreground/10" />
                  </div>
                </div>
              )}

              {/* 域名卡片网格 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((domain, idx) => {
                  const theme = cardThemes[idx % cardThemes.length];
                  const { sub, root } = splitName(domain.name);
                  const hasDates = domain.registeredAt || domain.expiresAt;
                  const validity = domain.expiresAt
                    ? getValidity(domain.registeredAt, domain.expiresAt, now)
                    : null;
                  const remaining = validity ? 100 - validity.progress : 0;
                  const barGradient =
                    remaining > 40
                      ? "from-emerald-500 to-green-400"
                      : remaining > 15
                        ? "from-amber-500 to-orange-400"
                        : "from-red-500 to-rose-400";
                  const units = validity
                    ? [validity.days, validity.hours, validity.minutes, validity.seconds]
                    : [];

                  return (
                    <a
                      key={domain.url}
                      href={domain.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 ${theme.hoverRing} hover:shadow-xl hover:shadow-foreground/5 transition-all duration-300 hover:-translate-y-1.5`}
                    >
                      {/* 悬停光晕 */}
                      <div
                        className={`pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full ${theme.glow} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                      />

                      <div className="relative flex flex-1 flex-col gap-4 p-5">
                        {/* 图标 + 状态 */}
                        <div className="flex items-start justify-between">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center ${theme.iconBg} ring-1 ring-inset ring-foreground/5 group-hover:scale-105 transition-transform duration-300`}
                          >
                            <Globe size={20} />
                          </div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-[11px] font-medium">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            </span>
                            {t("domains.active")}
                          </span>
                        </div>

                        {/* 域名名称 */}
                        <div className="space-y-1">
                          <h3 className="text-lg font-bold tracking-tight leading-tight flex flex-wrap items-baseline gap-x-1">
                            {sub && (
                              <span className="text-muted-foreground font-semibold">
                                {sub}.
                              </span>
                            )}
                            <span>{root}</span>
                          </h3>
                          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                            {getDesc(domain)}
                          </p>
                        </div>

                        {/* ==== 注册 / 到期时间（信息卡片） ==== */}
                        {hasDates && (
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-xl bg-muted/50 ring-1 ring-foreground/5 p-2.5 space-y-1.5">
                              <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                                <CalendarDays size={13} className="shrink-0 opacity-70" />
                                {t("domains.registered")}
                              </div>
                              {domain.registeredAt && (
                                <div className="font-mono text-sm font-semibold tabular-nums tracking-tight">
                                  {formatDate(domain.registeredAt)}
                                </div>
                              )}
                            </div>
                            <div className="rounded-xl bg-muted/50 ring-1 ring-foreground/5 p-2.5 space-y-1.5">
                              <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                                <CalendarClock size={13} className="shrink-0 opacity-70" />
                                {t("domains.expires")}
                              </div>
                              {domain.expiresAt && (
                                <div className="font-mono text-sm font-semibold tabular-nums tracking-tight">
                                  {formatDate(domain.expiresAt)}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* ==== 倒计时（数字方块 + 进度条） ==== */}
                        {validity && (
                          <div className="mt-auto space-y-3 pt-3 border-t border-foreground/10">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                                <Hourglass size={13} className="shrink-0 opacity-70" />
                                {t("domains.countdown")}
                              </span>
                              {!validity.expired && (
                                <span className="text-[11px] font-medium text-muted-foreground">
                                  {remaining.toFixed(1)}%
                                </span>
                              )}
                            </div>

                            {validity.expired ? (
                              <div className="rounded-xl bg-red-500/10 px-3 py-2 text-center text-sm font-semibold text-red-600 dark:text-red-400">
                                {t("domains.expired")}
                              </div>
                            ) : (
                              <>
                                {/* 数字时钟方块 */}
                                <div className="grid grid-cols-4 gap-2">
                                  {units.map((value, i) => (
                                    <div
                                      key={i}
                                      className={`relative flex flex-col items-center justify-center rounded-xl py-2 ${theme.numBg} ring-1 ring-inset ring-foreground/5 overflow-hidden`}
                                    >
                                      <span className="text-lg leading-none">
                                        <FlipNumber value={value} padded={i !== 0} />
                                      </span>
                                      <span className="mt-1 text-[10px] font-medium uppercase tracking-widest opacity-70">
                                        {timeUnits[i]}
                                      </span>
                                      {i === 3 && (
                                        <span className="absolute top-1 right-1 h-1 w-1 rounded-full bg-current animate-pulse" />
                                      )}
                                    </div>
                                  ))}
                                </div>

                                {/* 发光进度条 */}
                                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                  <div
                                    className={`h-full rounded-full bg-gradient-to-r ${barGradient} shadow-[0_0_10px_currentColor] transition-all duration-1000`}
                                    style={{ width: `${validity.progress}%` }}
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        )}

                        {/* 访问入口 */}
                        <div className="mt-auto pt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground/70 group-hover:text-foreground transition-colors">
                          <span>{t("common.visit")}</span>
                          <ArrowUpRight
                            size={14}
                            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                          />
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
