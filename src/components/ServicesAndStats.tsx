import {motion, useReducedMotion} from 'motion/react';
import {
  Activity,
  AlertTriangle,
  Headphones,
  Layers,
  ShieldCheck,
  Smartphone,
  Wifi,
  Zap,
} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import type {GatewayTelemetrySnapshot} from '../types/portal';

interface ServicesAndStatsProps {
  t: TranslationDictionary;
  telemetry: GatewayTelemetrySnapshot | null;
  telemetryLoading: boolean;
}

export function ServicesAndStats({t, telemetry, telemetryLoading}: ServicesAndStatsProps) {
  const prefersReduced = useReducedMotion();

  const serviceIcons = [Zap, ShieldCheck, Smartphone, Headphones];

  const statsItems = [
    {
      label: t.stats.labels.devices,
      value:
        telemetry?.telemetryAvailable && telemetry.connectedDevices !== null
          ? String(telemetry.connectedDevices)
          : t.stats.unavailableValue,
    },
    {
      label: t.stats.labels.sessions,
      value:
        telemetry && telemetry.activeSessions !== null
          ? String(telemetry.activeSessions)
          : t.stats.unavailableValue,
    },
    {
      label: t.stats.labels.uptime,
      value:
        telemetry?.telemetryAvailable && telemetry.uptimePercent !== null
          ? `${telemetry.uptimePercent}%`
          : t.stats.unavailableValue,
    },
    {
      label: t.stats.labels.bandwidth,
      value:
        telemetry?.telemetryAvailable && telemetry.availableBandwidthMbps !== null
          ? `${telemetry.availableBandwidthMbps} Mbps`
          : t.stats.unavailableValue,
    },
    {
      label: t.stats.labels.serviceState,
      value: telemetry
        ? t.stats.stateLabels[telemetry.serviceState]
        : t.stats.unavailableValue,
    },
  ];

  return (
    <>
      {/* About Section */}
      <section id="apropos" className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <motion.div
              initial={prefersReduced ? false : {opacity: 0, y: 18}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, margin: '-80px'}}
              transition={{duration: 0.45}}
              className="lg:col-span-5"
            >
              <p className="text-xs font-semibold tracking-wider text-[#D6AD55] uppercase">
                {t.about.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F8F7F2] text-balance">
                {t.about.title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#F8F7F2]/75">
                {t.about.description}
              </p>
            </motion.div>

            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-5">
              {t.about.points.map((point, index) => (
                <motion.div
                  key={point.title}
                  initial={prefersReduced ? false : {opacity: 0, y: 18}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, margin: '-60px'}}
                  transition={{duration: 0.4, delay: index * 0.08}}
                  className="vip-surface rounded-2xl p-5 flex flex-col justify-between hover:border-[#1677FF]/40 transition-colors"
                >
                  <div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#D6AD55]">
                      0{index + 1}.
                    </span>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#F8F7F2]">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#F8F7F2]/70">
                      {point.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#D6AD55] uppercase">
              {t.services.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F8F7F2] text-balance">
              {t.services.title}
            </h2>
            <p className="mt-3 text-base text-[#F8F7F2]/75">{t.services.subtitle}</p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.services.items.map((item, idx) => {
              const Icon = serviceIcons[idx] ?? Wifi;
              return (
                <motion.article
                  key={item.title}
                  initial={prefersReduced ? false : {opacity: 0, y: 20}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, margin: '-50px'}}
                  transition={{duration: 0.4, delay: idx * 0.08}}
                  whileHover={prefersReduced ? undefined : {y: -6, scale: 1.015}}
                  className="group vip-glass rounded-2xl p-6 flex flex-col justify-between transition-shadow hover:shadow-[0_20px_50px_-14px_rgba(22,119,255,0.3)]"
                >
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#071D49] border border-[#1677FF]/35 text-[#FFD76A] group-hover:border-[#FFD76A]/60 transition-colors">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold tracking-wide text-[#F8F7F2]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#F8F7F2]/75">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between text-xs text-[#F8F7F2]/50">
                    <span>VIP CITY</span>
                    <span className="font-mono-tabular">0{idx + 1}</span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Network Telemetry / Stats Section (Strictly NO fabricated numbers) */}
      <section
        aria-labelledby="network-stats-heading"
        className="relative py-20 px-4 sm:px-6 lg:px-8 border-t border-white/8 bg-[#040C20]/70"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#D6AD55] uppercase">
                {t.stats.eyebrow}
              </p>
              <h2
                id="network-stats-heading"
                className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F8F7F2]"
              >
                {t.stats.title}
              </h2>
              <p className="mt-2.5 text-sm text-[#F8F7F2]/70">{t.stats.subtitle}</p>
            </div>

            {telemetry && (
              <div className="flex items-center gap-2 text-xs text-[#F8F7F2]/65">
                <Layers className="w-4 h-4 text-[#1677FF]" aria-hidden="true" />
                <span>{telemetry.sourceLabel}</span>
              </div>
            )}
          </div>

          {!telemetryLoading && telemetry && !telemetry.telemetryAvailable && (
            <motion.div
              initial={prefersReduced ? false : {opacity: 0, y: 10}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true}}
              className="mt-8 rounded-2xl bg-[#071D49]/55 border border-[#D6AD55]/35 p-5 flex items-start gap-3.5"
            >
              <AlertTriangle className="w-5 h-5 text-[#FFD76A] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-display text-base font-semibold text-[#FFD76A]">
                  {t.stats.unavailableBanner}
                </p>
                {telemetry.unavailableReason && (
                  <p className="mt-1 text-sm text-[#F8F7F2]/75">{telemetry.unavailableReason}</p>
                )}
              </div>
            </motion.div>
          )}

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statsItems.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={prefersReduced ? false : {opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true}}
                transition={{duration: 0.35, delay: i * 0.06}}
                className="vip-surface rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#F8F7F2]/65">
                  <span>{stat.label}</span>
                  <Activity className="w-3.5 h-3.5 text-[#1677FF]/70" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono-tabular text-lg sm:text-xl font-semibold text-[#F8F7F2]">
                  {telemetryLoading ? '...' : stat.value}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
