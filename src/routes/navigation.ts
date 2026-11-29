import {
  HistoryIcon,
  LayoutDashboardIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
  StoreIcon,
  type LucideIcon,
} from "lucide-react";

import { paths } from "@/routes/paths";
import type { Permission } from "@/types/pay.types";

export interface NavItem {
  title: string;
  to: string;
  icon: LucideIcon;
  /** Shown only to roles that have this permission. */
  permission: Permission;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    title: "Operations",
    items: [
      {
        title: "Overview",
        to: paths.overview,
        icon: LayoutDashboardIcon,
        permission: "stats.read",
      },
      {
        title: "Payments",
        to: paths.payments,
        icon: ReceiptTextIcon,
        permission: "payments.read",
      },
      {
        title: "Merchants",
        to: paths.merchants,
        icon: StoreIcon,
        permission: "merchants.read",
      },
    ],
  },
  {
    title: "Team",
    items: [
      {
        title: "Staff",
        to: paths.staff,
        icon: ShieldCheckIcon,
        permission: "staff.manage",
      },
      {
        title: "Audit log",
        to: paths.audit,
        icon: HistoryIcon,
        permission: "audit.read",
      },
    ],
  },
];
