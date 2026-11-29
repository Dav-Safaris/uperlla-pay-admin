import {
  KeyRoundIcon,
  LogOutIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { initials } from "@/lib/format";
import { roleLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { navigation } from "@/routes/navigation";
import { paths } from "@/routes/paths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { signOut } from "@/store/requests/auth.requests";
import { selectStaff } from "@/store/slices/auth.slice";

const iconButton =
  "flex size-7 items-center justify-center rounded-md text-navy-200 transition-colors hover:bg-white/10 hover:text-white";

export function AppSidebar() {
  const { pathname } = useLocation();
  const toast = useToast();
  const dispatch = useAppDispatch();
  const staff = useAppSelector(selectStaff);
  const permissions = useAppSelector((state) => state.auth.permissions);
  const { isMobile, setOpenMobile, toggleSidebar, state } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };
  const isActive = (to: string) =>
    to === paths.overview ? pathname === to : pathname.startsWith(to);
  const groups = navigation
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        permissions.includes(item.permission),
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <Sidebar
      collapsible="icon"
      className="border-r-0 [&_[data-slot=sidebar-inner]]:overflow-hidden [&_[data-slot=sidebar-inner]]:rounded-r-2xl"
    >
      <SidebarHeader className="gap-3 px-3 pt-4 pb-2">
        <div className="flex items-center justify-between gap-2 px-1">
          {collapsed ? (
            <div className="flex w-full flex-col items-center gap-2">
              <NavLink
                to={paths.overview}
                aria-label="Overview"
                className="font-heading text-lg font-extrabold text-white italic"
              >
                U
              </NavLink>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label="Expand sidebar"
                    className="flex size-8 items-center justify-center rounded-md border border-white/10 text-navy-200 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <PanelLeftOpenIcon className="size-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Expand sidebar</TooltipContent>
              </Tooltip>
            </div>
          ) : (
            <>
              <NavLink
                to={paths.overview}
                onClick={closeOnMobile}
                className="flex items-end gap-1.5"
              >
                <Logo tone="light" />
                <span className="pb-0.5 font-heading text-sm font-bold text-mint">
                  Pay
                </span>
              </NavLink>
              {!isMobile && (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Collapse sidebar"
                  className={cn(iconButton, "border border-white/10")}
                >
                  <PanelLeftCloseIcon className="size-4" />
                </button>
              )}
            </>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        {groups.map((group) => (
          <SidebarGroup key={group.title} className="py-1">
            <SidebarGroupLabel className="text-navy-300">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActive(item.to);
                  return (
                    <SidebarMenuItem key={item.to} className="relative">
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className="text-navy-100 hover:bg-white/8 hover:text-white data-[active=true]:bg-white/10 data-[active=true]:font-medium data-[active=true]:text-mint"
                      >
                        <NavLink to={item.to} onClick={closeOnMobile}>
                          <item.icon />
                          <span className="flex-1">{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                      {active && !collapsed && (
                        <span className="absolute top-1.5 -right-2 h-5 w-0.5 rounded-full bg-mint" />
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3">
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg bg-white/5 p-2",
            collapsed && "justify-center bg-transparent p-0",
          )}
        >
          <Avatar className="size-8 shrink-0">
            <AvatarFallback className="bg-teal-600 text-xs font-semibold text-white">
              {initials(staff?.name)}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <>
              <div className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-sm font-medium text-white">
                  {staff?.name}
                </span>
                <span className="truncate text-xs text-navy-200">
                  {staff && roleLabel[staff.role]}
                </span>
              </div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to={paths.changePassword}
                    aria-label="Change password"
                    onClick={closeOnMobile}
                    className={iconButton}
                  >
                    <KeyRoundIcon className="size-4" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="top">Change password</TooltipContent>
              </Tooltip>
              <button
                type="button"
                aria-label="Sign out"
                onClick={async () => {
                  await dispatch(signOut());
                  toast.success("Signed out");
                }}
                className={iconButton}
              >
                <LogOutIcon className="size-4" />
              </button>
            </>
          )}
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
