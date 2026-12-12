import bellSvg from './icons/bell.svg?raw';
import bookSvg from './icons/book.svg?raw';
import calendarSvg from './icons/calendar.svg?raw';
import clipboardCheckSvg from './icons/clipboard-check.svg?raw';
import filePenSvg from './icons/file-pen.svg?raw';
import fileTextSvg from './icons/file-text.svg?raw';
import gearSvg from './icons/gear.svg?raw';
import globeSvg from './icons/globe.svg?raw';
import helpCircleSvg from './icons/help-circle.svg?raw';
import inboxSvg from './icons/inbox.svg?raw';
import landmarkSvg from './icons/landmark.svg?raw';
import layoutGridSvg from './icons/layout-grid.svg?raw';
import leafSvg from './icons/leaf.svg?raw';
import packageBoxSvg from './icons/package-box.svg?raw';
import panelLeftSvg from './icons/panel-left.svg?raw';
import receiptSvg from './icons/receipt.svg?raw';
import shieldCheckSvg from './icons/shield-check.svg?raw';
import truckSvg from './icons/truck.svg?raw';
import usersSvg from './icons/users.svg?raw';
import walletSvg from './icons/wallet.svg?raw';

const ICONS = {
  bell: bellSvg,
  book: bookSvg,
  calendar: calendarSvg,
  'clipboard-check': clipboardCheckSvg,
  'file-pen': filePenSvg,
  'file-text': fileTextSvg,
  gear: gearSvg,
  globe: globeSvg,
  'help-circle': helpCircleSvg,
  inbox: inboxSvg,
  landmark: landmarkSvg,
  'layout-grid': layoutGridSvg,
  leaf: leafSvg,
  'package-box': packageBoxSvg,
  'panel-left': panelLeftSvg,
  receipt: receiptSvg,
  'shield-check': shieldCheckSvg,
  truck: truckSvg,
  users: usersSvg,
  wallet: walletSvg,
};

export default function SidebarIcon({ name, size = 16 }) {
  const markup = ICONS[name];
  if (!markup) return null;
  return (
    <span
      className="admin-sidebar-icon"
      style={{ width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
