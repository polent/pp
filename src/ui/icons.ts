import volumeUp from '@material-symbols/svg-400/outlined/volume_up.svg?raw';
import volumeOff from '@material-symbols/svg-400/outlined/volume_off.svg?raw';
import notificationsOff from '@material-symbols/svg-400/outlined/notifications_off.svg?raw';
import notificationsActive from '@material-symbols/svg-400/outlined/notifications_active.svg?raw';
import help from '@material-symbols/svg-400/outlined/help.svg?raw';
import restaurant from '@material-symbols/svg-400/outlined/restaurant.svg?raw';
import sportsEsports from '@material-symbols/svg-400/outlined/sports_esports.svg?raw';
import cleaningServices from '@material-symbols/svg-400/outlined/cleaning_services.svg?raw';
import medicalServices from '@material-symbols/svg-400/outlined/medical_services.svg?raw';
import lightbulb from '@material-symbols/svg-400/outlined/lightbulb.svg?raw';
import monitoring from '@material-symbols/svg-400/outlined/monitoring.svg?raw';
import campaign from '@material-symbols/svg-400/outlined/campaign.svg?raw';
import priorityHigh from '@material-symbols/svg-400/outlined/priority_high.svg?raw';
import installMobile from '@material-symbols/svg-400/outlined/mobile_arrow_down.svg?raw';
import restartAlt from '@material-symbols/svg-400/outlined/restart_alt.svg?raw';
import close from '@material-symbols/svg-400/outlined/close.svg?raw';
import arrowBack from '@material-symbols/svg-400/outlined/arrow_back.svg?raw';
import egg from '@material-symbols/svg-400/outlined/egg.svg?raw';
import heartBroken from '@material-symbols/svg-400/outlined/heart_broken.svg?raw';

const ICONS = {
  volume_up: volumeUp,
  volume_off: volumeOff,
  notifications_off: notificationsOff,
  notifications_active: notificationsActive,
  help,
  restaurant,
  sports_esports: sportsEsports,
  cleaning_services: cleaningServices,
  medical_services: medicalServices,
  lightbulb,
  monitoring,
  campaign,
  priority_high: priorityHigh,
  install_mobile: installMobile,
  restart_alt: restartAlt,
  close,
  arrow_back: arrowBack,
  egg,
  heart_broken: heartBroken,
} as const;

export type IconName = keyof typeof ICONS;

export function setIcon(el: HTMLElement, name: IconName): void {
  el.dataset.icon = name;
  el.innerHTML = ICONS[name];
}

export function hydrateIcons(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-icon]').forEach((el) => {
    const name = el.dataset.icon as IconName | undefined;
    if (name && Object.hasOwn(ICONS, name)) {
      el.innerHTML = ICONS[name];
    }
  });
}
