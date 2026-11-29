import { LogOutIcon, MenuIcon, SettingsIcon } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { initials } from "@/lib/format";
import { roleLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { navigation } from "@/routes/navigation";
import { paths } from "@/routes/paths";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { signOut } from "@/store/requests/auth.requests";
import { selectStaff } from "@/store/slices/auth.slice";

/** The console's top bar: brand, the pages this role can open, and the account menu. */
export function TopNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const dispatch = useAppDispatch();
  const staff = useAppSelector(selectStaff);
  const permissions = useAppSelector((state) => state.auth.permissions);
  const [menuOpen, setMenuOpen] = useState(false);
  const items = navigation
    .flatMap((group) => group.items)
    .filter((item) => permissions.includes(item.permission));
  const isActive = (to: string) =>
    to === paths.overview ? pathname === to : pathname.startsWith(to);
  const leave = async () => {
    await dispatch(signOut());
    toast.success("Signed out");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 md:px-6">
        <Button
          variant="ghost"
          size="icon-sm"
          className="-ml-1 md:hidden"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <MenuIcon />
        </Button>
        <Link to={paths.overview} className="flex items-end gap-1.5">
          <Logo className="scale-90" />
          <span className="mb-0.5 rounded bg-teal-600 px-1.5 py-px text-[11px] font-semibold text-white">
            Pay
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden h-full items-stretch gap-1 md:flex"
        >
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex items-center gap-2 px-3 text-sm text-navy-500 transition-colors hover:text-navy-900",
                isActive(item.to) &&
                  "font-medium text-navy-900 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-teal-500",
              )}
            >
              <item.icon className="size-4" />
              {item.title}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Account"
                className="flex items-center gap-2 rounded-full py-1 pr-1 pl-3 text-sm text-navy-700 transition-colors hover:bg-navy-50"
              >
                <span className="hidden sm:inline">{staff?.name}</span>
                <Avatar className="size-7">
                  <AvatarFallback className="bg-navy-900 text-[11px] font-semibold text-white">
                    {initials(staff?.name)}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56">
              <DropdownMenuLabel className="grid font-normal">
                <span className="text-sm font-medium text-navy-900">
                  {staff?.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {staff?.email}
                  {staff && `, ${roleLabel[staff.role]}`}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate(paths.settings)}>
                <SettingsIcon />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={leave}>
                <LogOutIcon />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 gap-0">
          <SheetHeader className="border-b">
            <SheetTitle className="font-sans text-sm text-navy-900">
              Uperlla Pay
            </SheetTitle>
          </SheetHeader>
          <nav aria-label="Main" className="grid gap-1 p-3">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-600 hover:bg-navy-50",
                  isActive(item.to) && "bg-teal-50 font-medium text-teal-800",
                )}
              >
                <item.icon className="size-4" />
                {item.title}
              </NavLink>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
