import {motion, useReducedMotion} from 'motion/react';

interface VipCrownLogoProps {
  compact?: boolean;
  showWordmark?: boolean;
}

export function VipCrownLogo({compact = false, showWordmark = true}: VipCrownLogoProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <motion.div
        initial={prefersReduced ? false : {opacity: 0, scale: 0.85}}
        animate={{opacity: 1, scale: 1}}
        transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
        className="relative flex items-center justify-center"
      >
        <svg
          width={compact ? 32 : 38}
          height={compact ? 32 : 38}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_0_12px_rgba(214,173,85,0.4)]"
        >
          <defs>
            <linearGradient id="vipCrownGrad" x1="6" y1="8" x2="42" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFD76A" />
              <stop offset="52%" stopColor="#D6AD55" />
              <stop offset="100%" stopColor="#A67C2E" />
            </linearGradient>
            <linearGradient id="vipWifiArc" x1="16" y1="4" x2="32" y2="16" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#1677FF" />
            </linearGradient>
          </defs>

          {/* Subtle Wi-Fi wave hovering above the crown */}
          <motion.path
            d="M17 11.5C21 8.2 27 8.2 31 11.5"
            stroke="url(#vipWifiArc)"
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={prefersReduced ? undefined : {opacity: [0.55, 1, 0.55]}}
            transition={{duration: 2.8, repeat: Infinity, ease: 'easeInOut'}}
          />
          <motion.path
            d="M20.5 14.5C22.5 12.8 25.5 12.8 27.5 14.5"
            stroke="url(#vipWifiArc)"
            strokeWidth="2.2"
            strokeLinecap="round"
            animate={prefersReduced ? undefined : {opacity: [0.45, 1, 0.45]}}
            transition={{duration: 2.8, delay: 0.3, repeat: Infinity, ease: 'easeInOut'}}
          />

          {/* Sculpted Royal Crown */}
          <motion.path
            d="M8 34L11 19L18.5 25.5L24 16L29.5 25.5L37 19L40 34H8Z"
            fill="url(#vipCrownGrad)"
            stroke="#FFE9A3"
            strokeWidth="1.2"
            strokeLinejoin="round"
            animate={prefersReduced ? undefined : {y: [0, -1, 0]}}
            transition={{duration: 4, repeat: Infinity, ease: 'easeInOut'}}
          />
          <rect
            x="8"
            y="35.5"
            width="32"
            height="4"
            rx="2"
            fill="url(#vipCrownGrad)"
          />
          <circle cx="11" cy="18" r="2" fill="#FFD76A" />
          <circle cx="24" cy="15" r="2.3" fill="#FFF3C4" />
          <circle cx="37" cy="18" r="2" fill="#FFD76A" />
        </svg>
      </motion.div>

      {showWordmark && (
        <span className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap vip-gold-text">
          VIP CITY
        </span>
      )}
    </div>
  );
}
