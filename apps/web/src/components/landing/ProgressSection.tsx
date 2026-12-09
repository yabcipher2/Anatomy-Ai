import { useTranslation } from 'react-i18next';
import { GraduationCap, LineChart, Target } from 'lucide-react';
import { Reveal } from './motion';

const benefits = [
  {
    key: 'Progress',
    icon: GraduationCap,
    className: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30',
  },
  {
    key: 'Personalized',
    icon: LineChart,
    className: 'bg-blue-500/15 text-blue-300 ring-blue-400/30',
  },
  {
    key: 'Goals',
    icon: Target,
    className: 'bg-indigo-500/15 text-indigo-300 ring-indigo-400/30',
  },
] as const;

export const ProgressSection = () => {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
      {benefits.map(({ key, icon: Icon, className }, index) => (
        <Reveal key={key} delay={index * 100} dir="up" className="group flex items-start gap-2.5">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ring-1 ring-inset transition-transform duration-500 group-hover:scale-105 ${className}`}
          >
            <Icon size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="text-xs font-semibold leading-tight text-white sm:text-[13px]">
              {t(`landing.benefit${key}`)}
            </h3>
            <p className="mt-1 text-[11px] leading-snug text-slate-400">
              {t(`landing.benefit${key}Desc`)}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  );
};
