/**
 * Navigation.tsx - Admin Workspace Navigation
 *
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Desktop sidebar navigation and mobile sheet navigation for the Kiru Admin workspace.
 * Contains the main section links and the bottom user menu (Account, Public Site, Logout).
 *
 * ============================================================================
 * COMPONENTS
 * ============================================================================
 *
 * 1. Navigation (Desktop Sidebar)
 *    - Fixed left sidebar, visible on lg+ screens
 *    - Shows Kiru logo + workspace title at top
 *    - Lists all admin sections (Overview, Clients, Projects, Team, Tasks, Calendar, Chat, Visitors, Reports, Revenue)
 *    - Active section highlighted with gold accent bar
 *    - Chat section shows unread message count badge
 *    - Bottom: User menu trigger (User icon + name + email + chevron)
 *
 * 2. MobileNavigation (Mobile Sheet)
 *    - Hidden on desktop, shown on mobile
 *    - Opens a slide-out sheet from the left
 *    - Contains same navigation links + user menu
 *
 * ============================================================================
 * USER MENU LOGIC
 * ============================================================================
 * - Clicking the user section toggles userMenuOpen state
 * - When open, shows dropdown with:
 *   * Account → links to /account
 *   * Public Site → links to /
 *   * Logout → calls signOut() from Supabase Auth
 * - Chevron rotates up/down based on open state
 *
 * ============================================================================
 * THEME COLORS
 * ============================================================================
 * - Background: bg-navy/30 (dark navy with transparency)
 * - Active item: bg-primary-foreground/10 with gold left border
 * - Hover: hover:bg-primary-foreground/5 or hover:bg-navy/50
 * - User menu dropdown: opens above the user row with a dark navy background
 * - Icons: text-gold-deep for active/hover states
 *
 * PROPS:
 * - activeSection: Current active section ID
 * - onSelect: Callback when a section is clicked
 * - unreadCount: Number of unread chat messages (shown on chat badge)
 * - user: Current auth user object (email for display)
 * - userMenuOpen: Whether the user dropdown is open
 * - setUserMenuOpen: Callback to toggle user menu
 * - signOut: Supabase signOut function
 * - search: Current search query string
 * - setSearch: Callback to update search
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/site/Logo';
import {
  BarChart3,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  FileText,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  MessageCircle,
  TrendingUp,
  User,
  UserPlus,
  Users,
  Home,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ADMIN_NAVIGATION } from '@/pages/admin/types';

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  Building2,
  FolderKanban,
  Users,
  ListTodo,
  CalendarDays,
  MessageCircle,
  FileText,
  BarChart3,
  TrendingUp,
  UserPlus,
};

type NavigationProps = {
  activeSection: string;
  onSelect: (section: string) => void;
  unreadCount: number;
  notificationCounts?: Record<string, number>;
  user: { email?: string | null } | undefined;
  userMenuOpen: boolean;
  setUserMenuOpen: (open: boolean) => void;
  signOut: () => void;
};

export function Navigation({
  activeSection,
  onSelect,
  unreadCount,
  notificationCounts = {},
  user,
  userMenuOpen,
  setUserMenuOpen,
  signOut,
}: NavigationProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  // Keep a parent dropdown open when one of its children is the active section
  const parentForSection = (section: string) => {
    for (const item of ADMIN_NAVIGATION) {
      if (item.children && item.children.some((c) => c.id === section)) return item.id;
    }
    return null;
  };

  // Sync open dropdown when a child section becomes active
  useEffect(() => {
    const parent = parentForSection(activeSection);
    if (parent) setOpenDropdown(parent);
  }, [activeSection]);

  const getCount = (id: string) => notificationCounts[id] ?? 0;

  // For parent items, aggregate the count from all children
  const getItemCount = (item: (typeof ADMIN_NAVIGATION)[number]) => {
    if (!item.children) return getCount(item.id);
    return item.children.reduce((sum, child) => sum + getCount(child.id), 0);
  };
  return (
    <>
      <div className="flex h-full flex-col overflow-hidden">
        {/* Header: Kiru Logo + Workspace Title (fixed at top) */}
        <div className="shrink-0">
          <div className="flex items-center gap-3 px-5 py-6">
            <LogoMark variant="light" className="h-10 w-10 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold leading-none text-primary-foreground">
                Kiru<span className="text-gold">.</span>tech
              </p>
              <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-primary-foreground/50">
                Workspace
              </p>
            </div>
          </div>
          <div className="mx-5 mb-1 border-t border-primary-foreground/10" />
        </div>

        {/* Scrollable Navigation Links (scrollable middle) */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <nav aria-label="Admin navigation" className="space-y-1 px-3">
            {ADMIN_NAVIGATION.map((item) => {
              const Icon = ICON_MAP[item.icon] || LayoutDashboard;
              const isActive = activeSection === item.id;
              const count = getItemCount(item);
              const isDropdownOpen = openDropdown === item.id;
              // A parent is "active" when itself or any of its children is the active section
              const isParentActive = isActive || isDropdownOpen;

              // Items with children render as a dropdown parent
              if (item.children) {
                return (
                  <div key={item.id} className="relative">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setOpenDropdown(isDropdownOpen ? null : item.id)}
                      aria-expanded={isDropdownOpen}
                      aria-label={item.label}
                      className={`relative h-11 w-full justify-start gap-2 px-3 text-sm ${isParentActive ? 'bg-primary-foreground/10 text-primary-foreground' : 'text-primary-foreground/65 hover:bg-primary-foreground/5 hover:text-primary-foreground'}`}
                    >
                      {isParentActive && (
                        <span className="absolute inset-y-2 left-0 w-0.5 bg-gold" />
                      )}
                      <Icon className="h-[18px] w-[18px]" />
                      <span>{item.label}</span>
                      {count > 0 && (
                        <span className="absolute right-2 top-2 h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                          {count > 9 ? '9+' : count}
                        </span>
                      )}
                      <ChevronDown
                        className={`ml-auto h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                      />
                    </Button>
                    {isDropdownOpen && (
                      <div className="ml-8 space-y-0.5 border-l-2 border-gold/20 pl-2 py-1">
                        {item.children.map((child) => {
                          const childActive = activeSection === child.id;
                          const childCount = getCount(child.id);
                          return (
                            <Button
                              key={child.id}
                              type="button"
                              variant="ghost"
                              onClick={() => {
                                onSelect(child.id);
                                // Dropdown stays open; useEffect keeps it synced to activeSection
                              }}
                              aria-current={childActive ? 'page' : undefined}
                              className={`h-9 w-full justify-start gap-2 px-3 text-xs ${childActive ? 'bg-primary-foreground/10 text-primary-foreground' : 'text-primary-foreground/65 hover:bg-primary-foreground/5 hover:text-primary-foreground'}`}
                            >
                              <span>{child.label}</span>
                              {childCount > 0 && (
                                <span className="absolute right-2 top-2 h-4 min-w-4 items-center justify-center rounded-full bg-gold px-0.5 text-[9px] font-semibold text-navy">
                                  {childCount > 9 ? '9+' : childCount}
                                </span>
                              )}
                            </Button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Button
                  key={item.id}
                  type="button"
                  variant="ghost"
                  onClick={() => onSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative h-11 w-full justify-start gap-2 px-3 text-sm ${isActive ? 'bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground' : 'text-primary-foreground/65 hover:bg-primary-foreground/5 hover:text-primary-foreground'}`}
                >
                  {isActive && <span className="absolute inset-y-2 left-0 w-0.5 bg-gold" />}
                  <Icon className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                  {count > 0 && (
                    <span className="absolute right-2 top-2 h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                      {count > 9 ? '9+' : count}
                    </span>
                  )}
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Menu Section (fixed at bottom) */}
        <div className="shrink-0 relative border-t border-primary-foreground/10 bg-navy-deep/30 px-3 pb-4 pt-3">
          {userMenuOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-2 space-y-0.5 rounded-lg border border-primary-foreground/10 bg-navy-deep p-1.5 shadow-elegant">
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm text-background/80 hover:bg-primary-foreground/5 hover:text-background"
                asChild
                onClick={() => setUserMenuOpen(false)}
              >
                <Link to="/account">
                  <User className="h-4 w-4 shrink-0 text-gold" />
                  Account
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm text-background/80 hover:bg-primary-foreground/5 hover:text-background"
                asChild
                onClick={() => setUserMenuOpen(false)}
              >
                <Link to="/">
                  <Home className="h-4 w-4 shrink-0 text-gold" />
                  Public Site
                </Link>
              </Button>
              <div className="my-1 border-t border-primary-foreground/10" />
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full justify-start gap-3 rounded-md px-3 text-sm text-background/80 hover:bg-destructive/10 hover:text-destructive"
                onClick={() => {
                  setUserMenuOpen(false);
                  setLogoutConfirm(true);
                }}
              >
                <LogOut className="h-4 w-4 shrink-0 text-destructive" />
                Logout
              </Button>
            </div>
          )}
          <Button
            type="button"
            variant="ghost"
            className="h-auto w-full justify-start gap-3 rounded-lg px-2 py-2.5 text-left text-background hover:bg-primary-foreground/5 hover:text-background"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            aria-label="Open user menu"
            aria-expanded={userMenuOpen}
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/10 text-gold">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-background">
                {user?.email?.split('@')[0] ?? 'User'}
              </p>
              <p className="truncate text-xs text-background/60">{user?.email ?? 'No email'}</p>
            </div>
            <span className="shrink-0 text-primary-foreground/60 transition-colors">
              {userMenuOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
          </Button>
        </div>
      </div>

      {logoutConfirm && (
        <Dialog open={true} onOpenChange={setLogoutConfirm}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Confirm Logout</DialogTitle>
              <DialogDescription>Are you sure you want to log out?</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLogoutConfirm(false)}>
                No
              </Button>
              <Button type="button" variant="destructive" onClick={() => signOut()}>
                Yes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

export function MobileNavigation({
  activeSection,
  onSelect,
  unreadCount,
  user,
  userMenuOpen,
  setUserMenuOpen,
  signOut,
}: NavigationProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[280px] border-navy bg-navy p-0 text-primary-foreground"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Kiru workspace navigation</SheetTitle>
        </SheetHeader>
        <Navigation
          activeSection={activeSection}
          onSelect={onSelect}
          unreadCount={unreadCount}
          user={user}
          userMenuOpen={userMenuOpen}
          setUserMenuOpen={setUserMenuOpen}
          signOut={signOut}
        />
      </SheetContent>
    </Sheet>
  );
}
