import {
  Car,
  Coffee,
  CreditCard,
  Gamepad2,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  PiggyBank,
  ShoppingBag,
  Utensils,
  Wallet,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { BucketIconKey } from "@/lib/validations/bucket";

export const CUSTOM_BUCKET_ICONS: ReadonlyArray<{
  key: BucketIconKey;
  label: string;
  Icon: LucideIcon;
}> = [
  { key: "wallet", label: "Umum", Icon: Wallet },
  { key: "house", label: "Rumah", Icon: House },
  { key: "shopping-bag", label: "Belanja", Icon: ShoppingBag },
  { key: "car", label: "Transport", Icon: Car },
  { key: "zap", label: "Tagihan", Icon: Zap },
  { key: "wifi", label: "Internet", Icon: Wifi },
  { key: "coffee", label: "Jajan", Icon: Coffee },
  { key: "credit-card", label: "Cicilan", Icon: CreditCard },
  { key: "heart-pulse", label: "Kesehatan", Icon: HeartPulse },
  { key: "graduation-cap", label: "Pendidikan", Icon: GraduationCap },
  { key: "gift", label: "Keluarga", Icon: Gift },
  { key: "gamepad-2", label: "Hiburan", Icon: Gamepad2 },
];

const ICON_MAP: Record<string, LucideIcon> = {
  wallet: Wallet,
  house: House,
  "shopping-bag": ShoppingBag,
  car: Car,
  zap: Zap,
  wifi: Wifi,
  coffee: Coffee,
  "credit-card": CreditCard,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  gift: Gift,
  "gamepad-2": Gamepad2,
  utensils: Utensils,
  "piggy-bank": PiggyBank,
};

export function getBucketIconComponent(
  icon?: string | null,
  systemKey?: string | null
): LucideIcon {
  if (systemKey === "DAILY_SPEND") return Utensils;
  if (systemKey === "SAVING") return PiggyBank;
  if (icon && icon in ICON_MAP) return ICON_MAP[icon];
  return Wallet;
}

type BucketIconProps = {
  icon?: string | null;
  systemKey?: string | null;
  className?: string;
};

export function BucketIcon({
  icon,
  systemKey,
  className = "h-5 w-5",
}: BucketIconProps) {
  if (systemKey === "DAILY_SPEND") {
    return <Utensils className={className} />;
  }
  if (systemKey === "SAVING") {
    return <PiggyBank className={className} />;
  }

  switch (icon) {
    case "house":
      return <House className={className} />;
    case "shopping-bag":
      return <ShoppingBag className={className} />;
    case "car":
      return <Car className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "wifi":
      return <Wifi className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "gift":
      return <Gift className={className} />;
    case "gamepad-2":
      return <Gamepad2 className={className} />;
    case "utensils":
      return <Utensils className={className} />;
    case "piggy-bank":
      return <PiggyBank className={className} />;
    case "wallet":
    default:
      return <Wallet className={className} />;
  }
}
