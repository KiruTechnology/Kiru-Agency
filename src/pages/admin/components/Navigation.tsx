/**
 * Navigation.tsx - Admin Workspace Navigation
 * 
 * ============================================================================
 * OVERVIEW
 * ============================================================================
 * Desktop sidebar navigation and mobile sheet navigation for the Kiru Admin workspace.
 * Contains the main section links and the bottom user menu (Account, Logout, Public Site).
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
 *   * Logout → calls signOut() from Supabase Auth
 *   * Public Site → links to /
 * - Chevron rotates up/down based on open state
 * 
 * ============================================================================
 * THEME COLORS
 * ============================================================================
 * - Background: bg-navy/30 (dark navy with transparency)
 * - Active item: bg-primary-foreground/10 with gold left border
 * - Hover: hover:bg-primary-foreground/5 or hover:bg-navy/50
 * - User menu dropdown: bg-card with border-navy/30 and shadow-gold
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

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/site/Logo';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  User,
  Users,
  Home,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { ADMIN_NAVIGATION } from '@/pages/admin/types';

// ============================================================================
// ICON MAP
// ============================================================================
// Maps navigation item icon names to actual Lucide React icon components
// Some icons (FileText, BarChart3, TrendingUp) are not imported here to avoid
// unused import warnings; they render as placeholders
const ICON_MAP: Record<string, any> = {
  LayoutDashboard,
  Building2: Users, // Fallback - Building2 imported in Admin.tsx
  FolderKanban: Users, // Fallback
  Users,
  ListTodo: Users, // Fallback
  CalendarDays: Users, // Fallback
  MessageCircle,
  FileText: () => null,
  BarChart3: () => null,
  TrendingUp: () => null,
};

type NavigationProps = {
  activeSection: string;
  onSelect: (section: string) => void;
  unreadCount: number;
  user: { email?: string | null } | undefined;
  userMenuOpen: boolean;
  setUserMenuOpen: (open: boolean) => void;
  signOut: () => void;
  search: string;
  setSearch: (val: string) => void;
};

export function Navigation({
  activeSection,
  onSelect,
  unreadCount,
  user,
  userMenuOpen,
  setUserMenuOpen,
  signOut,
  search,
  setSearch,
}: NavigationProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Header: Kiru Logo + Workspace Title */}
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
      <div className="mx-5 mb-5 border-t border-primary-foreground/10" />

      {/* Navigation Links */}
      <nav aria-label="Admin navigation" className="space-y-1 px-3">
        {ADMIN_NAVIGATION.map((item) => {
          const Icon = ICON_MAP[item.icon] || LayoutDashboard;
          const isActive = activeSection === item.id;
          return (
            <Button
              key={item.id}
              type="button"
              variant="ghost"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative h-11 w-full justify-start gap-3 px-3 text-sm ${isActive ? 'bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground' : 'text-primary-foreground/65 hover:bg-primary-foreground/5 hover:text-primary-foreground'}`}
            >
              {isActive && <span className="absolute inset-y-2 left-0 w-0.5 bg-gold" />}
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
              {/* Unread message badge on Chat section */}
              {item.id === 'chat' && unreadCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-navy">
                  {unreadCount}
                </span>
              )}
            </Button>
          );
        })}
      </nav>

      {/* Bottom User Menu Section */}
      <div className="mt-auto px-4 pb-6 border-t border-navy/20 bg-navy/30">
        <Button
          type="button"
          variant="ghost"
          className="w-full flex items-center gap-3 px-3 py-3 text-left rounded-lg hover:bg-navy/50 transition-colors border-transparent focus-visible:border-gold"
          onClick={() => setUserMenuOpen((prev) => !prev)}
          aria-label="Open user menu"
        >
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/10 text-gold-deep font-semibold">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-primary-foreground truncate">
                {user?.email?.split('@')[0] ?? 'User'}
              </p>
              <p className="text-[10px] text-navy-soft/70 truncate">
                {user?.email ?? 'No email'}
              </p>
            </div>
          </div>
          <span className="ml-auto text-gold-deep transition-colors">
            {userMenuOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </Button>
        {userMenuOpen && (
          <div className="mt-3 space-y-1 rounded-lg border border-navy/30 bg-card shadow-gold">
            <Button
              type="button"
              variant="ghost"
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-primary-foreground hover:bg-gold/10 hover:text-gold-deep transition-colors"
              asChild
              onClick={() => setUserMenuOpen(false)}
            >
              <Link to="/account">
                <User className="h-4 w-4 shrink-0 text-gold-deep" />
                Account
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-primary-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              onClick={() => {
                setUserMenuOpen(false);
                void signOut();
              }}
            >
              <LogOut className="h-4 w-4 shrink-0 text-destructive" />
              Logout
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-primary-foreground hover:bg-gold/10 hover:text-gold-deep transition-colors"
              asChild
              onClick={() => setUserMenuOpen(false)}
            >
              <Link to="/">
                <Home className="h-4 w-4 shrink-0 text-gold-deep" />
                Public Site
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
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
  search,
  setSearch,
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
      <SheetContent side="left" className="w-[280px] border-navy bg-navy p-0 text-primary-foreground">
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
          search={search}
          setSearch={setSearch}
        />
      </SheetContent>
    </Sheet>
  );
}
