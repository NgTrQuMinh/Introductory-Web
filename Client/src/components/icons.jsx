/**
 * Bộ icon SVG nội tuyến — không thêm thư viện icon, không gọi mạng.
 * Mọi icon đều `aria-hidden`; nhãn truy cập đặt ở nút/link bao ngoài.
 */

function Svg({ className, children, filled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function CoffeeBeanIcon({ className }) {
  return (
    <Svg className={className}>
      <g transform="rotate(25 12 12)">
        <ellipse cx="12" cy="12" rx="6.4" ry="9.4" />
        <path d="M12 2.8c-3.1 2.8-3.1 5.5 0 8.4s3.1 5.6 0 8.4" />
      </g>
    </Svg>
  );
}

export function MenuIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function CloseIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Svg>
  );
}

export function PhoneIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M6.6 3.5h-2A1.6 1.6 0 0 0 3 5.1c0 8.7 7.2 15.9 15.9 15.9a1.6 1.6 0 0 0 1.6-1.6v-2a1.4 1.4 0 0 0-1.1-1.4l-3.2-.7a1.4 1.4 0 0 0-1.4.5l-1 1.2a12.7 12.7 0 0 1-5.8-5.8l1.2-1a1.4 1.4 0 0 0 .5-1.4l-.7-3.2a1.4 1.4 0 0 0-1.4-1.1Z" />
    </Svg>
  );
}

export function MapPinIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M20 10.4c0 5.1-8 11.1-8 11.1s-8-6-8-11.1a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10.2" r="2.8" />
    </Svg>
  );
}

export function ClockIcon({ className }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

export function CheckIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Svg>
  );
}

export function MailIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7 7.5 5.8L19.5 7" />
    </Svg>
  );
}

export function ChevronRightIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="m9 5 7 7-7 7" />
    </Svg>
  );
}

export function ArrowUpRightIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ArrowUpIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Svg>
  );
}

export function ChatIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M20.5 11.5a8 8 0 0 1-11.7 7.2l-4.3 1.2 1.2-4.2A8 8 0 1 1 20.5 11.5Z" />
      <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth="2.4" />
    </Svg>
  );
}

export function FacebookIcon({ className }) {
  return (
    <Svg className={className} filled>
      <path d="M14 8.5V6.8c0-.8.5-1 1-1h2.3V2.1L14.2 2C11.1 2 10 3.9 10 6.4v2.1H7.5V12H10v10h4V12h2.8l.4-3.5H14Z" />
    </Svg>
  );
}

export function InstagramIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function WifiIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M2.5 8.5a14 14 0 0 1 19 0M5.5 12a9.5 9.5 0 0 1 13 0M8.5 15.5a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function PlugIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M9 2.5v5M15 2.5v5M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0v-3ZM12 16v5" />
    </Svg>
  );
}

export function SnowflakeIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 2v20M4 6l16 12M20 6 4 18" />
      <path d="m9 4 3 2 3-2M9 20l3-2 3 2M4.5 9.5 7 12l-2.5 2.5M19.5 9.5 17 12l2.5 2.5" />
    </Svg>
  );
}

export function ParkingIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M9.5 16.5v-9h3.2a2.8 2.8 0 0 1 0 5.6H9.5" />
    </Svg>
  );
}

export function SunIcon({ className }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </Svg>
  );
}

export function TakeawayIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M5.5 7.5h13l1 13h-15l1-13Z" />
      <path d="M8.5 7.5v-1a3.5 3.5 0 0 1 7 0v1" />
    </Svg>
  );
}

export function CakeIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 20.5h16M5.5 20.5v-6a2.5 2.5 0 0 1 2.5-2.5h8a2.5 2.5 0 0 1 2.5 2.5v6" />
      <path d="M12 12V9M12 6.2c.9-.8 1.2-1.5 0-2.7-1.2 1.2-.9 1.9 0 2.7Z" />
      <path d="M5.5 16.5c1 .9 2 .9 3 0s2-.9 3 0 2 .9 3 0 2-.9 3 0" />
    </Svg>
  );
}

export function EyeIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.8" />
    </Svg>
  );
}

export function EyeOffIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 4l16 16" />
      <path d="M9.9 6.4A9.8 9.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a17 17 0 0 1-3.2 3.9M6.2 7.8A17.3 17.3 0 0 0 2.5 12s3.4 6 9.5 6a9.6 9.6 0 0 0 4-.9" />
      <path d="M10.2 10.3a2.8 2.8 0 0 0 3.6 3.9" />
    </Svg>
  );
}

export function LogoutIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M14.5 8V5.5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2V16" />
      <path d="M10 12h10.5M17.5 8.5 21 12l-3.5 3.5" />
    </Svg>
  );
}

export function PlusIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function PencilIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3l-1.2-1.2a2.1 2.1 0 0 0-3 0L4 15.8V20Z" />
      <path d="m13.6 6.4 4 4" />
    </Svg>
  );
}

export function TrashIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7" />
      <path d="M6.5 7l.8 12.1a1.6 1.6 0 0 0 1.6 1.4h6.2a1.6 1.6 0 0 0 1.6-1.4L17.5 7" />
      <path d="M10.5 11v5.5M13.5 11v5.5" />
    </Svg>
  );
}

export function SearchIcon({ className }) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Svg>
  );
}

export function RefreshIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M20 11a8 8 0 1 0-.7 4.5" />
      <path d="M20 4.5V11h-6.5" />
    </Svg>
  );
}

export function SettingsIcon({ className }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </Svg>
  );
}
