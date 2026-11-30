import { useId } from 'react';

const DROPLET_PATH =
  'M103.6,72.3c9.1-10.5,19.2-20.4,30.3-29.8,26.7,22.6,48.7,49.1,66.1,79.5,10.1,17.6,19.1,37.7,19.7,57.9.6,19.6-7.6,39.8-20.7,54.4-16.1,18-39.4,29.7-63.9,29.8-14.3,0-22-6.6-17.1-21.5,3.5-10.7,9.3-23.6,16.9-31.5,8.2-8.5,23.1-16.8,35.4-14.6,2.5,1.6,4.1,2.5,4.8,2.8,7.8,2.9,16.6-1.7,16.2-10.7-.4-10.4-13.3-15.4-20.6-7.5-.8.8-1.6,1.7-2.4,2.7-.6.7-1.3,1.2-2.2,1.6-3.2,1.3-6.8,1.8-10.8,1.5-4.7-.4-8.2-3.9-6.3-8.7.9-2.3,2.3-4.7,4.1-7.2,2.7-3.7,6.1-7.8,10.1-12.4,1.2-1.3,2.4-2.3,3.8-3,3.2-.7,5.7-.9,7.9-2.2,12.9-8.2.5-27.4-12-19.6-3.9,2.5-5.8,6.1-5.5,10.9.3,4.5-1.5,6.7-4.5,10.6-2.4,3.1-11.1,14.4-15.8,14.4-7.6,0-6-16-5.6-21,.3-3.2,1.3-6,3.2-8.2,1.5-1.8,2.5-3.3,2.9-4.3,3.2-8.1-3.6-16.7-12.3-15.6-7.5.9-12.3,9.3-8.5,16.1.3.6,1.4,2.1,4,5.3.6,1.6.6,3.3.6,5.9,0,5.5-.7,20.2-5.4,23.5-5.5,3.8-15.5-4.6-15.6-10.4,0-1.2-.1-2.7-.3-4.3-1.8-5.6-5.4-8.7-10.7-9.3-13.9-1.6-17.5,19.8-3.4,22.4,4.4.8,7.1,1.5,10,4.5,1.9,1.9,3.7,4.2,5.3,6.8,9.5,15.3,1.5,31.5-12.8,40-11.4,6.7-23.7,4.7-31.2-5.9-7.5-10.5-10.7-25.5-10-37.5.5-8.1,2.4-16.5,5.7-25.3,11.2-29.4,29.6-55.9,50.6-80.1Z';

const G_PATH =
  'M317.2,172.2v-24.2c20.9-.1,41.9,0,63.2,0,2.1,16.7-.6,33.7-9.3,47.3-15,23.4-43,30.6-69.5,23.4-25.3-6.8-42-27.2-46.1-53.2-2.9-18.4,3.3-38.9,15.9-52.4,26.2-27.9,75.4-27.8,100.7,1.7-6.2,7.1-12.7,13.3-19.5,18.7-4.8-5-8.8-9.1-14.7-11.9-14.6-6.8-31.6-4.8-43.4,6.2-6.3,5.9-10,13.9-10.9,23.9-1.5,16.4,5,31.6,19.5,39.6,6.4,3.5,14.1,4.8,23.1,3.8,13-1.5,23.4-9.9,25.6-22.9h-34.6Z';

export function ShieldLegalIcon({ size = 24, body = 'currentColor', detail = '#F3EFE6', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        fill={body}
        d="M12 2.2c-.8 0-1.6.2-2.3.5L5.2 4.6C4 5.1 3.2 6.3 3.2 7.6v4.6c0 5.1 3.5 8.8 7.6 10.3.8.3 1.6.3 2.4 0 4.1-1.5 7.6-5.2 7.6-10.3V7.6c0-1.3-.8-2.5-2-3l-4.5-1.9c-.7-.3-1.5-.5-2.3-.5z"
      />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="M6.4 8.2c0-1 .6-1.7 1.6-2.1l2.2-.9"
      />
      <path
        stroke={detail}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.7 12.6l2.3 2.3 4.6-4.8"
      />
    </svg>
  );
}

export function FlaskLabIcon({ size = 24, body = '#0D8A5E', detail = '#F8F9F6', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="8.2" y="2.2" width="7.6" height="3.2" rx="1.6" fill={body} />
      <path
        fill={body}
        d="M9.6 5h4.8v4.2l5.3 7.6c1.1 1.6 0 3.8-2 3.8H6.3c-2 0-3.1-2.2-2-3.8l5.3-7.6V5z"
      />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M8.8 13.8l-1.9 2.9"
      />
      <circle cx="11.2" cy="16.4" r="1.5" fill={detail} />
      <circle cx="14.7" cy="14.4" r="1.1" fill={detail} />
    </svg>
  );
}

export function LeafAeroIcon({ size = 24, body = '#1A382B', detail = '#D4A359', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        fill={body}
        d="M19.8 4.2c-6.2-.2-11.9 2.4-14.2 7.8-1.4 3.3-.6 6.8 1.6 8.6 2.1 1.7 5.6 1.8 8.7-.1 4.4-2.7 5.7-8.7 5.4-14.6-.1-.9-.7-1.6-1.5-1.7z"
      />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="M9.3 9.2c1.4-1.4 3.4-2.3 5.5-2.5"
      />
      <path
        stroke={detail}
        strokeWidth="2.1"
        strokeLinecap="round"
        d="M7.8 17.6c2.5-2.7 5.4-5.2 8.4-7.4"
      />
    </svg>
  );
}

export function HeartMedIcon({ size = 24, body = '#B07824', detail = '#F8F9F6', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        fill={body}
        d="M12 21.1c-.6 0-1.2-.2-1.7-.6C6.1 17.2 2.6 13.8 2.6 9.4 2.6 5.8 5.4 3.2 8.7 3.2c1.4 0 2.5.5 3.3 1.4.8-.9 1.9-1.4 3.3-1.4 3.3 0 6.1 2.6 6.1 6.2 0 4.4-3.5 7.8-7.7 11.1-.5.4-1.1.6-1.7.6z"
      />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M5.6 8.4c.3-1.5 1.4-2.6 2.9-2.8"
      />
      <path
        stroke={detail}
        strokeWidth="2.3"
        strokeLinecap="round"
        d="M12 9.2v5.2M9.4 11.8h5.2"
      />
    </svg>
  );
}

export function ChatIntakeIcon({ size = 24, body = '#1A382B', detail = '#F3EFE6', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        fill={body}
        d="M12 3C6.8 3 2.6 6.8 2.6 11.5c0 2.2.9 4.2 2.5 5.7-.3 1.4-1 2.7-1.7 3.4-.4.4 0 1 .5.9 1.8-.3 3.7-.9 5-1.7 1 .3 2 .4 3.1.4 5.2 0 9.4-3.8 9.4-8.7C21.4 6.8 17.2 3 12 3z"
      />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M6.4 8.2c1.1-1.4 2.8-2.3 4.8-2.5"
      />
      <circle cx="8.6" cy="11.6" r="1.35" fill={detail} />
      <circle cx="12" cy="11.6" r="1.35" fill={detail} />
      <circle cx="15.4" cy="11.6" r="1.35" fill={detail} />
    </svg>
  );
}

export function DocMedIcon({ size = 24, body = '#B07824', detail = '#F8F9F6', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="2.4" width="16" height="19.2" rx="4.5" fill={body} />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M7.2 6.8c0-1.1.8-1.9 1.9-1.9h2.2"
      />
      <path
        stroke={detail}
        strokeWidth="2.2"
        strokeLinecap="round"
        d="M12 8.2v4.6M9.7 10.5h4.6M8.8 16.5h6.4"
      />
    </svg>
  );
}

export function BadgeCheckIcon({ size = 24, body = '#0D8A5E', detail = '#F8F9F6', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.6" fill={body} />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="M6.6 8.3c1-1.5 2.6-2.5 4.5-2.7"
      />
      <path
        stroke={detail}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.4 12.2l2.5 2.5 4.9-5.1"
      />
    </svg>
  );
}

export function InstagramGummyIcon({ size = 20, body = '#D4A359', detail = '#07120D', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="6" fill={body} />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M6.4 7.6c0-1.1.9-2 2-2h2.2"
      />
      <circle cx="12" cy="12.2" r="3.6" stroke={detail} strokeWidth="2.2" />
      <circle cx="16.9" cy="7.3" r="1.25" fill={detail} />
    </svg>
  );
}

export function WhatsAppGummyIcon({ size = 20, body = '#10B981', detail = '#07120D', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="11.6" r="9.2" fill={body} />
      <path fill={body} d="M4.2 18.2l1.6-4.2 3.2 2.8-4 2.1c-.6.3-1.1-.2-.8-.7z" />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M6.8 8c1-1.4 2.6-2.3 4.4-2.5"
      />
      <path
        stroke={detail}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.4 8.8c.4-.4 1-.4 1.3.1l.8 1.1c.2.3.2.8-.1 1.1l-.5.5c.6 1 1.4 1.8 2.4 2.4l.5-.5c.3-.3.8-.3 1.1-.1l1.1.8c.5.3.5.9.1 1.3-.7.8-1.9 1-3 .5-2.2-1-4.1-2.9-5.1-5.1-.5-1.1-.3-2.3.4-3.1z"
      />
    </svg>
  );
}

export function TrichomeIcon({ size = 28, className = '' }) {
  const uid = useId();
  const headId = `tric-head-${uid}`;
  const stalkId = `tric-stalk-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={headId} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#F7DA9C" />
          <stop offset="55%" stopColor="#D4A359" />
          <stop offset="100%" stopColor="#9F6719" />
        </radialGradient>
        <linearGradient id={stalkId} x1="32" y1="30" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22A97A" />
          <stop offset="100%" stopColor="#0D6E4B" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#0B1913" />
      <path d="M26 54 C28 45, 29 38, 29.5 33 L34.5 33 C35 38, 36 45, 38 54 Z" fill={`url(#${stalkId})`} />
      <ellipse cx="32" cy="53.5" rx="12" ry="3.5" fill="#10B981" fillOpacity="0.35" />
      <circle cx="32" cy="24" r="14.5" fill={`url(#${headId})`} />
      <path
        d="M23.5 21.5 A9.2 9.2 0 0 1 30.8 14.5"
        stroke="#FFFFFF"
        strokeOpacity="0.72"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="22.8" cy="26.2" r="1.7" fill="#FFFFFF" fillOpacity="0.6" />
    </svg>
  );
}

export function ClimateLeafIcon({ size = 28, className = '' }) {
  const uid = useId();
  const leafId = `leaf-grad-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={leafId} x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#25B885" />
          <stop offset="100%" stopColor="#0D7A53" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#13261E" />
      <path
        d="M13 38 A20 20 0 1 1 51 38"
        stroke="#D4A359"
        strokeOpacity="0.35"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M13 38 A20 20 0 0 1 44 16"
        stroke="#D4A359"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M41.5 21.5 C31 21, 22 25.5, 19.5 34.5 C18 40, 20.5 45, 25 47 C29.5 49, 35.5 47.5, 39.5 43.5 C44.5 38.5, 44.5 29.5, 43.5 23.2 C43.3 22.1, 42.5 21.5, 41.5 21.5 Z"
        fill={`url(#${leafId})`}
      />
      <path
        d="M23.5 43.5 C28 38.5, 32.5 34.5, 37.5 30.5"
        stroke="#13261E"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24.2 31.2 C26.2 28.5, 29.6 26.8, 33.4 26.2"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="46" cy="17.5" r="3.6" fill="#D4A359" />
    </svg>
  );
}

export function GekkoMonogramIcon({ size = 28, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#0B1913" stroke="#D4A359" strokeOpacity="0.6" strokeWidth="2" />
      <g transform="translate(8, 7) scale(0.32)">
        <path fill="#F3EFE6" transform="translate(-250, -82)" d={G_PATH} />
      </g>
      <circle cx="44" cy="18" r="5" fill="#D4A359" />
      <path
        d="M42.2 16.4 A2.6 2.6 0 0 1 44.8 15.6"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GekkoDropletIcon({ size = 24, className = '' }) {
  const uid = useId();
  const gradId = `drop-grad-${uid}`;
  return (
    <svg width={size} height={Math.round(size * 1.25)} viewBox="42 26 196 248" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="80" y1="36" x2="200" y2="258" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAC074" />
          <stop offset="55%" stopColor="#D4A359" />
          <stop offset="100%" stopColor="#B07824" />
        </linearGradient>
      </defs>
      <path fill={`url(#${gradId})`} d={DROPLET_PATH} />
      <path
        stroke="#FFFFFF"
        strokeOpacity="0.52"
        strokeWidth="8"
        strokeLinecap="round"
        d="M95 112 C104 94, 117 78, 130 65"
      />
    </svg>
  );
}
