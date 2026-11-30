import { useEffect, useState } from "react";
import { DOMAINS, DOMAIN_GROUPS, type DomainItem } from "@/lib/data";
import { useLanguage } from "@/contexts/AppContext";
import { Globe, ExternalLink, Server, CalendarDays, CalendarClock, Timer } from "lucide-react";

const groupColors = [
  {
    icon: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    dot: "bg-blue-500",
    bar: "from-blue-500 to-cyan-500",
    border: "border-blue-500/20 dark:border-blue-400/20",
  },
  {
    icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
    bar: "from-emerald-500 to-teal-500",
    border: "border-emerald-500/20 dark:border-emerald-400/20",
  },
  {
    icon: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    dot: "bg-purple-500",
    bar: "from-purple-500 to-fuchsia-500",
    border: "border-purple-500/20 dark:border-purple-400/20",
  },
  {
    icon: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    dot: "bg-orange-500",
    bar: "from-orange-500 to-amber-500",
    border: "border-orange-500/20 dark:border-orange-400/20",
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

  // 有效期进度：注册 → 到期 已过去的比例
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
    hours: expired ? 0 : Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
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
      ? d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const total = DOMAINS.length;
  const groupCount = DOMAIN_GROUPS.filter((g) =>
    DOMAINS.some((d) => d.group === g.id),
  ).length;

  return (
    <div className="min-h-screen pb-20 px-4 md:px-8 max-w-6xl mx-auto space-y-16 animate-in fade-in slide-in-from-bottom-10 duration-700">
      {/* 页面标题 */}
      <div className="text-center space-y-4 mt-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 via-emerald-500/20 to-purple-500/20 border border-blue-500/20 mb-2">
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
          const color = groupColors[gi % groupColors.length];

          return (
            <section key={group.id} className="space-y-6">
              {/* 分组标题（该组有多个域名时才显示，避免与唯一域名卡片重复） */}
              {items.length > 1 && (
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${color.icon}`}
                  >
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
                    <div
                      className={`mt-1 h-0.5 w-16 rounded-full bg-gradient-to-r ${color.bar}`}
                    />
                  </div>
                </div>
              )}

              {/* 域名卡片网格 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {items.map((domain) => {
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
                      className={`group relative flex flex-col gap-3 p-5 rounded-2xl border-2 bg-card hover:bg-accent/40 ${color.border} hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`shrink-0 w-2.5 h-2.5 rounded-full ${color.dot}`}
                          />
                          <span className="text-base font-semibold tracking-tight truncate">
                            {domain.name}
                          </span>
                        </div>
                        <ExternalLink
                          size={16}
                          className="shrink-0 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed pl-5">
                        {getDesc(domain)}
                      </p>

                      {/* 注册 / 到期时间 */}
                      {hasDates && (
                        <div className="mt-1 flex flex-col gap-1.5 pl-5 text-xs text-muted-foreground">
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
                      )}

                      {/* 有效期进度条（注册 → 到期） */}
                      {validity && (
                        <div className="mt-1 ml-5 space-y-1.5">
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
                      )}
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
