import {
  Analytics01Icon,
  AlertCircleIcon,
  ArrowLeft01Icon,
  BalanceScaleIcon,
  Brain02Icon,
  FocusIcon,
  ArrowRight01Icon,
  ArrowUp02Icon,
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowDownRight01Icon,
  ArrowUpRight01Icon,
  Calendar03Icon,
  CalendarCheck01Icon,
  Call02Icon,
  ChartLineData01Icon,
  Cancel01Icon,
  Clock01Icon,
  CheckmarkSquare02Icon,
  Download04Icon,
  ClipboardIcon,
  FavouriteIcon,
  File01Icon,
  InformationCircleIcon,
  SmartPhone01Icon,
  Task01Icon,
  Tick02Icon,
  TrendingDownIcon,
  TrendingUpIcon,
  HealthIcon,
  InjectionIcon,
  Leaf01Icon,
  Moon02Icon,
  PackageIcon,
  Search01Icon,
  SecurityCheckIcon,
  ShieldPlusIcon,
  SmartWatch01Icon,
  SmileIcon,
  HeartPulseIcon,
  Home09Icon,
  FaceIdIcon,
  Hospital01Icon,
  Key01Icon,
  Location01Icon,
  Logout03Icon,
  Mail01Icon,
  Medicine02Icon,
  Mic01Icon,
  PlusSignIcon,
  Notification01Icon,
  SentIcon,
  SparklesIcon,
  SquareLock02Icon,
  StethoscopeIcon,
  TestTube01Icon,
  ViewIcon,
  ViewOffSlashIcon,
  WifiDisconnected02Icon,
} from '@hugeicons/core-free-icons';

import HugeIcon, { type IconSvgObject } from '@/shared/components/HugeIcon/HugeIcon';

type IconProps = { size?: number; color: string };

export const IconMail = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Mail01Icon} size={size} color={color} />
);
export const IconCalendar = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Calendar03Icon} size={size} color={color} />
);
export const IconLock = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={SquareLock02Icon} size={size} color={color} />
);
export const IconFaceId = ({ size = 22, color }: IconProps) => (
  <HugeIcon icon={FaceIdIcon} size={size} color={color} />
);
export const IconEye = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={ViewIcon} size={size} color={color} />
);
export const IconEyeOff = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={ViewOffSlashIcon} size={size} color={color} />
);
export const IconBack = ({ size = 22, color }: IconProps) => (
  <HugeIcon icon={ArrowLeft01Icon} size={size} color={color} />
);
export const IconPhone = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Call02Icon} size={size} color={color} />
);
export const IconPin = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Location01Icon} size={size} color={color} />
);
export const IconMic = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Mic01Icon} size={size} color={color} />
);
export const IconFlask = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={TestTube01Icon} size={size} color={color} />
);
export const IconSend = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={SentIcon} size={size} color={color} />
);
export const IconClinic = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Hospital01Icon} size={size} color={color} />
);
export const IconSearch = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={Search01Icon} size={size} color={color} />
);
export const IconHeartPulse = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={HealthIcon} size={size} color={color} />
);
export const IconChartLine = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={ChartLineData01Icon} size={size} color={color} />
);
export const IconCalendarCheck = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={CalendarCheck01Icon} size={size} color={color} />
);
export const IconClipboard = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={ClipboardIcon} size={size} color={color} />
);
export const IconHeart = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={FavouriteIcon} size={size} color={color} />
);
export const IconInfo = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={InformationCircleIcon} size={size} color={color} />
);
export const IconCheck = ({ size = 14, color }: IconProps) => (
  <HugeIcon icon={Tick02Icon} size={size} color={color} />
);
export const IconDevice = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={SmartPhone01Icon} size={size} color={color} />
);

/* The tab bar's icons: outline at rest, filled when selected. `body` names the shapes that fill;
   the rest of the icon's lines are cut out of the fill in `cut`. */
export type TabIconProps = { size?: number; color: string; active?: boolean; cut?: string };

function tabIcon(icon: IconSvgObject, body: readonly number[]) {
  return function TabIcon({ size = 22, color, active, cut }: TabIconProps) {
    return <HugeIcon icon={icon} size={size} color={color} solid={active ? body : undefined} cut={cut} />;
  };
}

export const IconTabHome = tabIcon(Home09Icon, [0]);
export const IconTabToDo = tabIcon(CheckmarkSquare02Icon, [0]);
export const IconTabRecord = tabIcon(Analytics01Icon, [0]);
export const IconTabPlan = tabIcon(Task01Icon, [0, 2]);
export const IconTabCare = tabIcon(HeartPulseIcon, [0]);
export const IconClose = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={Cancel01Icon} size={size} color={color} strokeWidth={2} />
);
export const IconChevronRight = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ArrowRight01Icon} size={size} color={color} strokeWidth={1.8} />
);
export const IconClock = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={Clock01Icon} size={size} color={color} />
);
export const IconChevronLeft = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ArrowLeft01Icon} size={size} color={color} strokeWidth={1.8} />
);
export const IconChevronDown = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ArrowDown01Icon} size={size} color={color} strokeWidth={1.8} />
);
export const IconArrowUp = ({ size = 14, color }: IconProps) => (
  <HugeIcon icon={ArrowUp02Icon} size={size} color={color} strokeWidth={2} />
);
export const IconArrowDown = ({ size = 14, color }: IconProps) => (
  <HugeIcon icon={ArrowDown02Icon} size={size} color={color} strokeWidth={2} />
);
export const IconBellOutline = ({ size = 24, color }: IconProps) => (
  <HugeIcon icon={Notification01Icon} size={size} color={color} />
);
export const IconPill = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Medicine02Icon} size={size} color={color} />
);
export const IconFile = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={File01Icon} size={size} color={color} />
);
export const IconArrowUpRight = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ArrowUpRight01Icon} size={size} color={color} strokeWidth={2} />
);
export const IconArrowDownRight = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ArrowDownRight01Icon} size={size} color={color} strokeWidth={2} />
);
export const IconPlus = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={PlusSignIcon} size={size} color={color} strokeWidth={1.8} />
);
export const IconTrendUp = ({ size = 12, color }: IconProps) => (
  <HugeIcon icon={TrendingUpIcon} size={size} color={color} strokeWidth={2} />
);
export const IconTrendDown = ({ size = 12, color }: IconProps) => (
  <HugeIcon icon={TrendingDownIcon} size={size} color={color} strokeWidth={2} />
);
export const IconSpark = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={SparklesIcon} size={size} color={color} strokeWidth={1.8} />
);
export const IconArrowRight = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ArrowRight01Icon} size={size} color={color} strokeWidth={1.8} />
);
export const IconAlert = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={AlertCircleIcon} size={size} color={color} />
);
export const IconSyringe = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={InjectionIcon} size={size} color={color} />
);
export const IconStethoscope = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={StethoscopeIcon} size={size} color={color} />
);

/* The Plan and Care tabs: the questionnaires, what a plan adds, and the catalog's categories. */
export const IconSmile = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={SmileIcon} size={size} color={color} />
);
export const IconMoon = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Moon02Icon} size={size} color={color} />
);
export const IconShieldCheck = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={SecurityCheckIcon} size={size} color={color} />
);
export const IconShieldPlus = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={ShieldPlusIcon} size={size} color={color} />
);
export const IconScales = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={BalanceScaleIcon} size={size} color={color} />
);
export const IconScan = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={FocusIcon} size={size} color={color} />
);
export const IconBrain = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Brain02Icon} size={size} color={color} />
);
export const IconWatch = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={SmartWatch01Icon} size={size} color={color} />
);
export const IconLeaf = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Leaf01Icon} size={size} color={color} />
);
export const IconPackage = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={PackageIcon} size={size} color={color} />
);
/** A clipboard with lines: "A daily plan you can answer" (the Plan tab's icon, unfilled). */
export const IconTask = ({ size = 18, color }: IconProps) => (
  <HugeIcon icon={Task01Icon} size={size} color={color} />
);

/* Profile: security, privacy and logging out. */
export const IconKey = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Key01Icon} size={size} color={color} />
);
export const IconDownload = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Download04Icon} size={size} color={color} />
);
export const IconLogout = ({ size = 16, color }: IconProps) => (
  <HugeIcon icon={Logout03Icon} size={size} color={color} />
);
export const IconWifiOff = ({ size = 20, color }: IconProps) => (
  <HugeIcon icon={WifiDisconnected02Icon} size={size} color={color} />
);
