import { ItemDef } from '../types/game';

interface ItemIconProps {
  kind: ItemDef['iconKind'];
  className?: string;
}

export function ItemIcon({ kind, className = 'w-7 h-7' }: ItemIconProps) {
  switch (kind) {
    case 'nut':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon
            points="18,4 30,11 30,25 18,32 6,25 6,11"
            fill="#94a3b8"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <circle cx="18" cy="18" r="6" fill="#334155" stroke="#1e293b" strokeWidth="1.6" />
          <path d="M12 10 L17 13" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'custom_nut':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon
            points="18,4 30,11 30,25 18,32 6,25 6,11"
            fill="#3b82f6"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <circle cx="18" cy="18" r="6" fill="#1e293b" stroke="#93c5fd" strokeWidth="1.6" />
          <path d="M9 14 L27 22" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'taranka':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M6 18 C11 10, 22 10, 28 18 C22 26, 11 26, 6 18 Z"
            fill="#d9a05b"
            stroke="#451a03"
            strokeWidth="2"
          />
          <polygon points="27,18 33,12 33,24" fill="#b47b38" stroke="#451a03" strokeWidth="1.8" />
          <circle cx="11" cy="17" r="1.8" fill="#1c1917" />
          <path d="M16 14 L18 22 M21 14 L23 22" stroke="#78350f" strokeWidth="1.4" />
        </svg>
      );
    case 'pie':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <ellipse cx="18" cy="20" rx="13" ry="8" fill="#eab308" stroke="#713f12" strokeWidth="2" />
          <path d="M12 17 Q18 13 24 17" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="15" cy="21" r="2" fill="#991b1b" />
          <circle cx="21" cy="20" r="1.8" fill="#991b1b" />
        </svg>
      );
    case 'rusty_key':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <circle cx="11" cy="18" r="6" fill="#d97706" stroke="#451a03" strokeWidth="2" />
          <circle cx="11" cy="18" r="2.2" fill="#0f172a" />
          <path
            d="M17 18 L31 18 M25 18 L25 24 M30 18 L30 23"
            stroke="#f59e0b"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'crowbar':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M7 28 L25 10 C27 8 30 9 30 13"
            stroke="#ef4444"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path d="M6 29 L11 24" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'flashlight_body':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect
            x="6"
            y="14"
            width="17"
            height="8"
            rx="2"
            fill="#64748b"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <polygon
            points="23,13 30,10 30,26 23,23"
            fill="#94a3b8"
            stroke="#0f172a"
            strokeWidth="2"
          />
        </svg>
      );
    case 'working_flashlight':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <polygon points="27,12 35,7 35,29 27,24" fill="#fde047" opacity="0.7" />
          <rect
            x="4"
            y="14"
            width="17"
            height="8"
            rx="2"
            fill="#f59e0b"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <polygon
            points="21,13 28,10 28,26 21,23"
            fill="#fef08a"
            stroke="#0f172a"
            strokeWidth="2"
          />
        </svg>
      );
    case 'duct_tape':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <circle cx="18" cy="18" r="11" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
          <circle cx="18" cy="18" r="5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M27 23 L33 26" stroke="#3b82f6" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'batteries':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="7" y="10" width="9" height="19" rx="2" fill="#10b981" stroke="#0f172a" strokeWidth="2" />
          <rect x="10" y="7" width="3" height="3" fill="#e2e8f0" />
          <rect x="20" y="10" width="9" height="19" rx="2" fill="#10b981" stroke="#0f172a" strokeWidth="2" />
          <rect x="23" y="7" width="3" height="3" fill="#e2e8f0" />
          <path d="M11.5 16 L11.5 22 M9.5 19 L13.5 19" stroke="#ecfdf5" strokeWidth="1.8" />
        </svg>
      );
    case 'rope':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <ellipse cx="18" cy="18" rx="11" ry="8" stroke="#d97706" strokeWidth="4" />
          <ellipse cx="18" cy="18" rx="6" ry="4" stroke="#92400e" strokeWidth="2.4" />
          <path d="M25 23 L31 29" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'makeshift_hook':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path d="M6 27 Q14 18 22 14" stroke="#d97706" strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="22,8 30,12 30,20 22,24 16,18 16,12" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
          <path d="M25 14 L32 8" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'pepper':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path d="M18 7 Q22 5 24 9" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M17 10 C24 11, 26 22, 13 30 C11 24, 12 13, 17 10 Z"
            fill="#ef4444"
            stroke="#450a0a"
            strokeWidth="2"
          />
          <path d="M16 14 Q19 17 15 23" stroke="#fca5a5" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'fiery_pie':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <ellipse cx="18" cy="21" rx="13" ry="8" fill="#ea580c" stroke="#431407" strokeWidth="2" />
          <path d="M14 14 Q16 7 18 12 Q21 6 23 14" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="15" cy="22" r="2" fill="#991b1b" />
          <circle cx="22" cy="21" r="2" fill="#dc2626" />
        </svg>
      );
    case 'mega_battery':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="7" y="10" width="22" height="19" rx="3" fill="#059669" stroke="#0f172a" strokeWidth="2" />
          <rect x="10" y="6" width="5" height="4" rx="1" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="21" y="6" width="5" height="4" rx="1" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M19 14 L15 20 H20 L17 26" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'magic_teapot':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <ellipse cx="18" cy="21" rx="10" ry="8.5" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
          <path d="M26 19 L33 13" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M8 17 C4 17, 4 25, 9 25" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="18" cy="11" r="3" fill="#fde047" stroke="#451a03" strokeWidth="1.6" />
        </svg>
      );
    case 'access_card':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="9" width="28" height="18" rx="3" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
          <rect x="4" y="13" width="28" height="4" fill="#0f172a" />
          <rect x="8" y="20" width="7" height="4" rx="1" fill="#fde047" />
        </svg>
      );
    case 'gold_fuse':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="10" y="7" width="16" height="22" rx="3" fill="#eab308" stroke="#451a03" strokeWidth="2" />
          <rect x="13" y="12" width="10" height="12" rx="1.5" fill="#fef08a" stroke="#713f12" strokeWidth="1.4" />
          <path d="M18 14 L15.5 18 H20 L17.5 22" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'decoded_code':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="5" y="7" width="26" height="22" rx="3" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="2" />
          <path d="M9 15 H16 M9 20 H25" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="14" r="3.5" fill="#38bdf8" />
        </svg>
      );
    case 'silpo_croissant':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M7 23 C7 13, 15 10, 18 10 C21 10, 29 13, 29 23 C25 25, 22 23, 18 23 C14 23, 11 25, 7 23 Z"
            fill="#f59e0b"
            stroke="#451a03"
            strokeWidth="2"
          />
          <path d="M13 12 L15 22 M18 10 V22 M23 12 L21 22" stroke="#92400e" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M11 16 Q18 13 25 16" stroke="#fde047" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'fora_coupon':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="9" width="28" height="18" rx="3" fill="#facc15" stroke="#14532d" strokeWidth="2" />
          <rect x="4" y="9" width="8" height="18" rx="2" fill="#16a34a" />
          <path d="M16 15 H28 M16 21 H24" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="8" cy="18" r="2.2" fill="#fef08a" />
        </svg>
      );
    case 'atb_bag':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M12 12 C12 7, 24 7, 24 12"
            stroke="#1d4ed8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M8 12 H28 L30 30 H6 Z"
            fill="#eff6ff"
            stroke="#1e3a8a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="9" y="18" width="18" height="7" rx="1.5" fill="#1d4ed8" />
          <path d="M12 21.5 H24" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'energy_kvass':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="11" y="9" width="14" height="21" rx="3" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          <rect x="14" y="6" width="8" height="3" rx="1" fill="#fde047" stroke="#052e16" strokeWidth="1.4" />
          <path d="M19 13 L15 19 H20 L17 25" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'silpo_croissant':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M7 23 C7 13, 15 10, 18 10 C21 10, 29 13, 29 23 C25 25, 22 23, 18 23 C14 23, 11 25, 7 23 Z"
            fill="#f59e0b"
            stroke="#451a03"
            strokeWidth="2"
          />
          <path d="M13 12 L15 22 M18 10 V22 M23 12 L21 22" stroke="#92400e" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M11 16 Q18 13 25 16" stroke="#fde047" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'fora_coupon':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="4" y="9" width="28" height="18" rx="3" fill="#facc15" stroke="#14532d" strokeWidth="2" />
          <rect x="4" y="9" width="8" height="18" rx="2" fill="#16a34a" />
          <path d="M16 15 H28 M16 21 H24" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="8" cy="18" r="2.2" fill="#fef08a" />
        </svg>
      );
    case 'atb_bag':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <path
            d="M12 12 C12 7, 24 7, 24 12"
            stroke="#1d4ed8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M8 12 H28 L30 30 H6 Z"
            fill="#eff6ff"
            stroke="#1e3a8a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="9" y="18" width="18" height="7" rx="1.5" fill="#1d4ed8" />
          <path d="M12 21.5 H24" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'energy_kvass':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="11" y="9" width="14" height="21" rx="3" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          <rect x="14" y="6" width="8" height="3" rx="1" fill="#fde047" stroke="#052e16" strokeWidth="1.4" />
          <path d="M19 13 L15 19 H20 L17 25" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'secret_plan':
    default:
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none">
          <rect x="6" y="7" width="24" height="22" rx="3" fill="#1d4ed8" stroke="#0f172a" strokeWidth="2" />
          <path
            d="M11 14 L25 14 M11 19 L19 19 M22 21 L26 25 M26 21 L22 25"
            stroke="#bae6fd"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
