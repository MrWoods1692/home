import { useEffect, useState } from "react";
import { DOMAINS, DOMAIN_GROUPS, type DomainItem } from "@/lib/data";
import { useLanguage } from "@/contexts/AppContext";
import {
  Globe,
  Server,
  ShieldCheck,
  ArrowUpRight,
  CalendarDays,
  CalendarClock,
  Timer,
} from "lucide-react";

// 每张卡片的主题色（按索引循环）
const cardThemes = [
  {
    iconBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
    bar: "from-blue-500 to-cyan-400",
    hoverRing: "hover:ring-blue-400/60",
    glow: "bg-blue-500/10",
    chip: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
    bar: "from-emerald-500 to-teal-400",
    hoverRing: "hover:ring-emerald-400/60",
    glow: "bg-emerald-500/10",
    chip: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    iconBg: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    dot: "bg-purple-500",
    bar: "from-purple-500 to-fuchsia-400",
    hoverRing: "hover:ring-purple-400/60",
    glow: "bg-purple-500/10",
    chip: "bg-purple-500/10 text-purple-700 dark:text-purple-300",
  },
  {
    iconBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    dot: "bg-orange-500",
    bar: "from-orange-500 to-amber-400",
    hoverRing: "hover:ring-orange-400/60",
    glow: "bg-orange-500/10",
    chip: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
  },
  {
    iconBg: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
    dot: "bg-pink-500",
    bar: "from-pink-500 to-rose-400",
    hoverRing: "hover:ring-pink-400/60",
    glow: "bg-pink-500/10",
    chip: "bg-pink-500/10 text-pink-700 dark:text-pink-300",
  },
  {
    iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    dot: "bg-cyan-500",
    bar: "from-cyan-500 to-sky-400",
    hoverRing: "hover:ring-cyan-400/60",
    glow: "bg-cyan-500/10",
    chip: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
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

  // 提取域名主体与前缀（如 blog.mrcwoods.com → 前缀 blog，主体 mrcwoods.com）
  const splitName = (name: string) => {
    const parts = name.split(".");
    if (parts.length > 2) return { sub: parts.slice(0, -2).join("."), root: parts.slice(-2).join(".") };
    return { sub: "", root: name };
  };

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
        {DOMAIN_GROUPS.map((group, gi) => {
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
                  const barColor =
                    remaining > 40
                      ? "bg-emerald-500"
                      : remaining > 15
                        ? "bg-amber-500"
                        : "bg-red-500";

                  return (
                    <a
                      key={domain.url}
                      href={domain.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 ${theme.hoverRing} hover:shadow-xl hover:shadow-foreground/5 transition-all duration-300 hover:-translate-y-1.5`}
                    >
                      {/* 顶部渐变装饰条 */}
                      <div
                        className={`h-1 w-full bg-gradient-to-r ${theme.bar} opacity-70 group-hover:opacity-100 transition-opacity`}
                      />
                      {/* 悬停光晕 */}
                      <div
                        className={`pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full ${theme.glow} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                      />

                      <div className="relative flex flex-col gap-4 p-5 flex-1">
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

                        {/* 日期 + 进度条（仅有数据的域名显示） */}
                        {hasDates && validity && (
                          <div className="mt-auto space-y-3 pt-3 border-t border-foreground/10">
                            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                              {domain.registeredAt && (
                                <span className="flex items-center gap-1.5">
                                  <CalendarDays size={13} className="shrink-0 opacity-60" />
                                  {t("domains.registered")}：{formatDate(domain.registeredAt)}
                                </span>
                              )}
                              {domain.expiresAt && (
                                <span className="flex items-center gap-1.5">
                                  <CalendarClock size={13} className="shrink-0 opacity-60" />
                                  {t("domains.expires")}：{formatDate(domain.expiresAt)}
                                </span>
                              )}
                            </div>

                            <div className="space-y-1.5">
                              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                  className={`h-full rounded-full transition-all duration-1000 ${barColor}`}
                                  style={{ width: `${validity.progress}%` }}
                                />
                              </div>
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="flex items-center gap-1 text-muted-foreground">
                                  <Timer size={12} className="shrink-0" />
                                  {t("domains.countdown")}
                                </span>
                                {validity.expired ? (
                                  <span className="font-medium text-red-600 dark:text-red-400">
                                    {t("domains.expired")}
                                  </span>
                                ) : (
                                  <span className="font-mono font-semibold tabular-nums">
                                    {validity.days}{t("common.time.day")}{" "}
                                    {String(validity.hours).padStart(2, "0")}{t("common.time.hour")}{" "}
                                    {String(validity.minutes).padStart(2, "0")}{t("common.time.minute")}{" "}
                                    {String(validity.seconds).padStart(2, "0")}{t("common.time.second")}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 访问入口 */}
                        <div className="mt-auto pt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground/70 group-hover:text-foreground transition-colors">
                          <ShieldCheck size={13} />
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
