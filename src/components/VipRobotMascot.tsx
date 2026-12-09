import {useEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import {BookOpen, MessageCircle, Sparkles, X} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import {buildSupportWhatsappUrl} from '../i18n/translations';
import type {SupportConfig} from '../types/portal';

interface VipRobotMascotProps {
  t: TranslationDictionary;
  onOpenHelp: () => void;
  supportConfig?: SupportConfig;
}

export function VipRobotMascot({t, onOpenHelp, supportConfig}: VipRobotMascotProps) {
  const prefersReduced = useReducedMotion();
  const [messageIndex, setMessageIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const msgTimer = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % t.robot.messages.length);
    }, 5200);
    return () => clearInterval(msgTimer);
  }, [t.robot.messages.length]);

  useEffect(() => {
    if (prefersReduced) return;
    const blinkTimer = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3600);
    return () => clearInterval(blinkTimer);
  }, [prefersReduced]);

  const whatsappUrl = buildSupportWhatsappUrl(supportConfig, t.contact.whatsappPrefill);

  return (
    <div className="relative inline-flex items-end gap-3 select-none">
      {/* Interactive Assistant Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{opacity: 0, y: 12, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.96}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="vip-glass-blue absolute bottom-full left-0 z-30 mb-3 w-72 sm:w-80 rounded-2xl p-4 shadow-2xl"
            role="dialog"
            aria-label={t.robot.title}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FFD76A]" aria-hidden="true" />
                <span className="font-display text-sm font-semibold text-[#F8F7F2]">
                  {t.robot.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.robot.close}
                className="p-1.5 rounded-lg text-[#F8F7F2]/70 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#F8F7F2]/85">
              {t.robot.messages[messageIndex]}
            </p>

            <div className="mt-3.5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenHelp();
                }}
                className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-xs font-medium text-[#F8F7F2] text-left transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#1677FF] shrink-0" aria-hidden="true" />
                <span>{t.robot.openHelp}</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl bg-[#00D99A]/15 hover:bg-[#00D99A]/25 border border-[#00D99A]/35 text-xs font-medium text-[#00D99A] transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.robot.openWhatsapp}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot Trigger Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        whileHover={prefersReduced ? undefined : {scale: 1.04, y: -3}}
        whileTap={prefersReduced ? undefined : {scale: 0.97}}
        aria-expanded={isOpen}
        aria-label={t.robot.askHelp}
        className="group relative flex items-end gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD76A] rounded-2xl p-1"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  y: [0, -5, 0],
                  transition: {duration: 3.4, repeat: Infinity, ease: 'easeInOut'},
                }
          }
          className="relative w-20 h-24 sm:w-24 sm:h-28 shrink-0"
        >
          <svg
            viewBox="0 0 120 138"
            className="w-full h-full drop-shadow-[0_12px_20px_rgba(2,8,23,0.75)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="robotBodyGrad" x1="25" y1="55" x2="95" y2="130" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F8F7F2" />
                <stop offset="65%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#071D49" />
              </linearGradient>
              <linearGradient id="robotHeadGrad" x1="25" y1="22" x2="95" y2="75" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="70%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="robotCrown" x1="40" y1="2" x2="80" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFD76A" />
                <stop offset="100%" stopColor="#B8872C" />
              </linearGradient>
              <linearGradient id="robotVisor" x1="34" y1="36" x2="86" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#071D49" />
                <stop offset="100%" stopColor="#020817" />
              </linearGradient>
            </defs>

            {/* Golden Crown */}
            <motion.g
              animate={prefersReduced ? undefined : {y: isHovered ? -3 : [0, -1.5, 0]}}
              transition={{duration: 2.6, repeat: Infinity, ease: 'easeInOut'}}
            >
              <path
                d="M42 23L45 10L53 16L60 6L67 16L75 10L78 23H42Z"
                fill="url(#robotCrown)"
                stroke="#FFF3C4"
                strokeWidth="1"
              />
              <rect x="42" y="23.5" width="36" height="3.5" rx="1.7" fill="url(#robotCrown)" />
            </motion.g>

            {/* Left & Right Articulated Arms */}
            <motion.g
              style={{transformOrigin: '28px 82px'}}
              animate={
                prefersReduced
                  ? undefined
                  : isHovered
                    ? {rotate: [0, -18, 8, -14, 0], transition: {duration: 0.9}}
                    : {rotate: [-3, 4, -3], transition: {duration: 3.2, repeat: Infinity}}
              }
            >
              <rect x="16" y="76" width="14" height="30" rx="7" fill="#071D49" stroke="#1677FF" strokeOpacity="0.45" />
              <circle cx="23" cy="108" r="6" fill="#F8F7F2" />
            </motion.g>

            <motion.g
              style={{transformOrigin: '92px 82px'}}
              animate={
                prefersReduced
                  ? undefined
                  : isHovered
                    ? {rotate: [0, 24, -8, 20, 0], transition: {duration: 0.9}}
                    : {rotate: [3, -4, 3], transition: {duration: 3.2, repeat: Infinity}}
              }
            >
              <rect x="90" y="76" width="14" height="30" rx="7" fill="#071D49" stroke="#1677FF" strokeOpacity="0.45" />
              <circle cx="97" cy="108" r="6" fill="#F8F7F2" />
            </motion.g>

            {/* Torso */}
            <rect
              x="32"
              y="72"
              width="56"
              height="52"
              rx="20"
              fill="url(#robotBodyGrad)"
              stroke="#1677FF"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />

            {/* Chest Wi-Fi Icon */}
            <g transform="translate(60, 99)">
              <circle cx="0" cy="8" r="2.8" fill="#1677FF" />
              <path
                d="M-7 2C-3.2 -1.5 3.2 -1.5 7 2"
                stroke="#1677FF"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M-12 -4C-5.5 -9.5 5.5 -9.5 12 -4"
                stroke="#1677FF"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Head with gentle tilt */}
            <motion.g
              style={{transformOrigin: '60px 52px'}}
              animate={
                prefersReduced
                  ? undefined
                  : {rotate: isHovered ? 4 : [-1.5, 1.5, -1.5]}
              }
              transition={{duration: 4.5, repeat: Infinity, ease: 'easeInOut'}}
            >
              {/* Side Ear Pods */}
              <rect x="24" y="42" width="8" height="18" rx="4" fill="#071D49" stroke="#1677FF" />
              <rect x="88" y="42" width="8" height="18" rx="4" fill="#071D49" stroke="#1677FF" />

              {/* Head Shell */}
              <rect
                x="30"
                y="28"
                width="60"
                height="44"
                rx="18"
                fill="url(#robotHeadGrad)"
                stroke="#F8F7F2"
                strokeWidth="1.2"
              />

              {/* Midnight Navy Visor */}
              <rect
                x="36"
                y="36"
                width="48"
                height="28"
                rx="11"
                fill="url(#robotVisor)"
                stroke="#1677FF"
                strokeOpacity="0.6"
              />

              {/* Luminous Blue Eyes */}
              <ellipse
                cx="49"
                cy="49"
                rx="4.8"
                ry={isBlinking ? 0.8 : 5.2}
                fill="#38BDF8"
                style={{filter: 'drop-shadow(0 0 6px #1677FF)'}}
              />
              <ellipse
                cx="71"
                cy="49"
                rx="4.8"
                ry={isBlinking ? 0.8 : 5.2}
                fill="#38BDF8"
                style={{filter: 'drop-shadow(0 0 6px #1677FF)'}}
              />
              {/* Smile curve */}
              <path
                d="M54 57C56.5 59.5 63.5 59.5 66 57"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </motion.g>
          </svg>
        </motion.div>

        {/* Speech Bubble */}
        {!isOpen && (
          <div className="mb-4 max-w-[220px] sm:max-w-[260px] rounded-2xl rounded-bl-sm bg-[#071D49]/85 backdrop-blur-md border border-[#1677FF]/35 px-3.5 py-2.5 text-left shadow-lg">
            <p className="text-xs font-medium text-[#F8F7F2] leading-snug">
              {t.robot.messages[messageIndex]}
            </p>
            <span className="mt-1 inline-block text-[11px] font-medium text-[#FFD76A] group-hover:underline">
              {t.robot.askHelp}
            </span>
          </div>
        )}
      </motion.button>
    </div>
  );
}
