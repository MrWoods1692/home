import { useEffect, useState } from "react";
import { BASE_DATE, BASE_DURATION, SKILLS } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/AppContext";
import { 
  Code2, 
  Terminal, 
  Database, 
  Settings, 
  Monitor, 
  Wrench, 
  Layers,
  Clock,
  Globe
} from "lucide-react";

const categoryIconMap: Record<string, any> = {
  "frontend": Code2,
  "framework": Layers,
  "backend": Terminal,
  "systems": Settings,
  "client": Monitor,
  "db": Database,
  "server": Settings,
  "deploy": Globe,
  "virtual": Layers,
  "os": Monitor,
  "container": Database,
  "tools": Wrench,
  "ai": Code2,
  "team": Layers
};

export function SkillsSection() {
  const [duration, setDuration] = useState(BASE_DURATION);
  const { t, language } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const diffMs = now.getTime() - BASE_DATE.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      let years = BASE_DURATION.years;
      let months = BASE_DURATION.months;
      let days = BASE_DURATION.days + diffDays;

      while (days >= 30) {
        days -= 30;
        months += 1;
      }
      while (months >= 12) {
        months -= 12;
        years += 1;
      }

      setDuration({ years, months, days });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getCategoryInfo = (cat: string) => {
    const map: Record<string, string> = {
      "前端开发": "frontend",
      "前端框架": "framework",
      "后端开发": "backend",
      "系统编程": "systems",
      "客户端开发": "client",
      "数据库": "db",
      "服务器运维": "server",
      "部署平台": "deploy",
      "虚拟化": "virtual",
      "操作系统": "os",
      "容器化": "container",
      "开发工具": "tools",
      "AI 辅助": "ai",
      "团队协作": "team"
    };
    const key = map[cat] || "tools";
    return {
      key,
      label: t(`skills.${key}`),
      Icon: categoryIconMap[key] || Wrench
    };
  };

  const unitMap: Record<string, {y: string, m: string, d: string}> = {
    'zh-CN': { y: '年', m: '月', d: '天' },
    'en': { y: ' Years', m: ' Months', d: ' Days' }
  };
  const units = unitMap[language] || unitMap['en'];

  return (
    <div className="space-y-12">
      <div className="paper-3d-black p-8 text-center space-y-4">
        <div className="flex justify-center">
          <Clock className="w-12 h-12 animate-spin-slow" />
        </div>
        <h2 className="text-3xl">{t('skills.duration')}</h2>
        <div className="text-4xl md:text-5xl font-hand-semibold tracking-wider">
          {duration.years}{units.y} {duration.months}{units.m} {duration.days}{units.d}
        </div>
        <p className="opacity-60 italic text-sm">Keep Learning, Keep Growing</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {SKILLS.map((skill, idx) => {
          const { label, Icon } = getCategoryInfo(skill.category);
          return (
            <div key={idx} className="paper-3d-white p-6 space-y-4 group hover:-translate-y-2 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon size={20} />
                </div>
                <h3 className="text-2xl">{label}</h3>
              </div>
              <div className="hand-divider opacity-10 !my-2" />
              <div className="flex flex-wrap gap-2">
                {skill.items.map((item, i) => {
                  const itemMap: Record<string, string> = {
                    "宝塔面板": "bt_panel",
                    "运行环境": "runtime",
                    "开发工具": "dev_tools",
                    "客户端 & 其他": "client_other"
                  };
                  const key = itemMap[item];
                  const borderColors = [
                    "#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3",
                    "#54a0ff", "#5f27cd", "#01a3a4", "#f368e0",
                    "#ff9f43", "#0abde3", "#10ac84", "#ee5a24"
                  ];
                  const borderColor = borderColors[(idx * 7 + i * 3) % borderColors.length];
                  return (
                    <Badge key={i} variant="secondary" className="hand-border bg-transparent hover:bg-primary hover:text-primary-foreground transition-all px-3 py-1" style={{ borderColor }}>
                      {key ? t(`common.skills.${key}`) : item}
                    </Badge>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
