import { DOMAINS, DOMAIN_GROUPS, type DomainItem } from "@/lib/data";
import { useLanguage } from "@/contexts/AppContext";
import { Globe, ExternalLink, Server } from "lucide-react";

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

export default function DomainsPage() {
  const { t } = useLanguage();

  const getDesc = (domain: DomainItem) =>
    t(`domains.desc.${domain.descKey}`) || domain.desc;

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
              {/* 分组标题 */}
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

              {/* 域名卡片网格 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {items.map((domain) => (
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
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
