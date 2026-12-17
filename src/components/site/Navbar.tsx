import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LogoMark } from '@/components/site/Logo';
import { useAuth } from '@/hooks/useAuth';
import { dropdowns, sectionLinks, type DropdownMenu, type MenuItem } from '@/data/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';

const dropdownPanelId = (label: string) =>
  `nav-dropdown-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeMenuItem, setActiveMenuItem] = useState<MenuItem | null>(null);
  const navRef = useRef<HTMLElementTagNameMap['header']>(null);
  const lastScrollY = useRef(0);
  const { pathname } = useLocation();
  const { user, role, clientId } = useAuth();
  const dashboardPath = role ? '/admin' : clientId ? '/client' : '/account';
  const isHome = pathname === '/';
  const activeSection = useActiveSection(sectionLinks.map((section) => section.id));
  const isCurrentPath = (to: string) =>
    pathname === to || (to === '/work' && pathname === '/projects');
  const isDropdownCurrent = (menu: DropdownMenu) =>
    menu.groups.some((group) => group.items.some((item) => isCurrentPath(item.to)));

  useEffect(() => {
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 8);

      // Hide header when scrolling down, show when scrolling up
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setIsScrollingDown(true);
      } else if (currentScrollY < lastScrollY.current) {
        setIsScrollingDown(false);
      }

      lastScrollY.current = currentScrollY;
      setActiveDropdown(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!activeDropdown) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target))
        setActiveDropdown(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveDropdown(null);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [activeDropdown]);

  const closeMenus = () => {
    setActiveDropdown(null);
    setActiveMenuItem(null);
    setMobileOpen(false);
  };
  const sectionTarget = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const openDropdown = (menu: DropdownMenu) => {
    setActiveDropdown(menu.label);
    setActiveMenuItem(menu.groups[0]?.items[0] ?? null);
  };

  const renderDropdownItems = (menu: DropdownMenu) => (
    <div className={`nav-mega-content nav-mega-content-${menu.groups.length}`}>
      {menu.groups.map((group) => (
        <div key={group.title} className="nav-mega-group">
          <h3 className="nav-mega-heading">{group.title}</h3>
          <div className="nav-mega-items">
            {group.items.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeMenus}
                onMouseEnter={() => setActiveMenuItem(item)}
                onFocus={() => setActiveMenuItem(item)}
                className={`nav-mega-item ${activeMenuItem?.label === item.label ? 'is-selected' : ''} ${isCurrentPath(item.to) ? 'is-current-page' : ''}`}
                aria-current={isCurrentPath(item.to) ? 'page' : undefined}
              >
                <span className="nav-mega-icon">
                  <item.icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0">
                  <span className="nav-mega-label">{item.label}</span>
                  <span className="nav-mega-description">{item.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
      <aside className="nav-mega-feature" aria-live="polite">
        <span className="nav-mega-feature-eyebrow">
          {activeMenuItem?.label ?? menu.feature.eyebrow}
        </span>
        <h3>{activeMenuItem?.label ?? menu.feature.title}</h3>
        <p>{activeMenuItem?.detail ?? menu.feature.description}</p>
        <Link
          to={activeMenuItem?.to ?? menu.feature.to}
          onClick={closeMenus}
          className="nav-mega-feature-link"
        >
          {activeMenuItem ? 'Explore this service' : menu.feature.linkLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </aside>
    </div>
  );

  return (
    <header
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-shadow duration-200 ${scrolled ? 'border-border bg-background shadow-soft' : 'border-border/70 bg-background/95 backdrop-blur'} transition-transform duration-300 ease-in-out ${isScrollingDown ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <div className="mx-auto flex h-[3.75rem] w-full max-w-7xl items-center justify-between gap-5 px-4 sm:px-5 lg:px-8">
        <Link to="/" onClick={closeMenus} className="group flex shrink-0 items-center gap-2">
          <LogoMark variant="navy" className="h-8 w-8 transition-transform group-hover:scale-105" />
          <span className="font-display text-lg font-bold text-navy sm:text-xl">
            Kiru<span className="text-gold">.</span>tech
          </span>
        </Link>

        <nav className="hidden h-full items-center gap-1 lg:flex" aria-label="Main navigation">
          {dropdowns.slice(0, 2).map((dropdown) => {
            const isOpen = activeDropdown === dropdown.label;
            const isCurrentPage = isDropdownCurrent(dropdown);
            return (
              <div
                key={dropdown.label}
                className="nav-dropdown h-full"
                onMouseEnter={() => activeDropdown !== dropdown.label && openDropdown(dropdown)}
                onMouseLeave={() => {
                  setActiveDropdown(null);
                  setActiveMenuItem(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={dropdownPanelId(dropdown.label)}
                  onFocus={() => openDropdown(dropdown)}
                  onClick={() => (isOpen ? closeMenus() : openDropdown(dropdown))}
                  className={`nav-trigger ${isOpen ? 'is-open' : ''} ${isCurrentPage ? 'is-current' : ''}`}
                >
                  {dropdown.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform" />
                </button>
                {isOpen && (
                  <div
                    id={dropdownPanelId(dropdown.label)}
                    className={`nav-mega nav-mega-wide ${dropdown.groups.length === 1 ? 'nav-mega-narrow' : ''}`}
                    role="region"
                    aria-label={`${dropdown.label} navigation`}
                  >
                    {renderDropdownItems(dropdown)}
                  </div>
                )}
              </div>
            );
          })}
          {sectionLinks.map((section) => {
            const isCurrentSection = isHome && activeSection === section.id;
            return (
              <Link
                key={section.id}
                to={sectionTarget(section.id)}
                onClick={closeMenus}
                className={`nav-direct-link ${isCurrentSection ? 'is-current' : ''}`}
                aria-current={isCurrentSection ? 'location' : undefined}
              >
                {section.label}
              </Link>
            );
          })}
          {(() => {
            const dropdown = dropdowns[2];
            const isOpen = activeDropdown === dropdown.label;
            const isCurrentPage = isDropdownCurrent(dropdown);
            return (
              <div
                className="nav-dropdown h-full"
                onMouseEnter={() => activeDropdown !== dropdown.label && openDropdown(dropdown)}
                onMouseLeave={() => {
                  setActiveDropdown(null);
                  setActiveMenuItem(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={dropdownPanelId(dropdown.label)}
                  onFocus={() => openDropdown(dropdown)}
                  onClick={() => (isOpen ? closeMenus() : openDropdown(dropdown))}
                  className={`nav-trigger ${isOpen ? 'is-open' : ''} ${isCurrentPage ? 'is-current' : ''}`}
                >
                  {dropdown.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform" />
                </button>
                {isOpen && (
                  <div
                    id={dropdownPanelId(dropdown.label)}
                    className="nav-mega nav-mega-narrow"
                    role="region"
                    aria-label={`${dropdown.label} navigation`}
                  >
                    {renderDropdownItems(dropdown)}
                  </div>
                )}
              </div>
            );
          })()}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {user ? (
            <Button variant="gold" size="sm" asChild>
              <Link to={dashboardPath}>Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth">Sign in</Link>
              </Button>
              <Button variant="gold" size="sm" asChild>
                <Link to={sectionTarget('contact')}>Start a project</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center text-navy lg:hidden"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="nav-mobile-panel max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-border bg-background lg:hidden"
        >
          <div className="container-kiru flex flex-col gap-1 py-3">
            {dropdowns.map((dropdown) => {
              const isOpen = activeDropdown === dropdown.label;
              const isCurrentPage = isDropdownCurrent(dropdown);
              return (
                <div key={dropdown.label} className="border-b border-border/70">
                  <button
                    type="button"
                    onClick={() => setActiveDropdown(isOpen ? null : dropdown.label)}
                    aria-expanded={isOpen}
                    aria-controls={`mobile-${dropdownPanelId(dropdown.label)}`}
                    className={`flex min-h-11 w-full items-center justify-between px-2 text-left text-sm font-bold text-navy ${isCurrentPage ? 'is-current' : ''}`}
                  >
                    {dropdown.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`mobile-${dropdownPanelId(dropdown.label)}`}
                      className="grid gap-1 pb-3 pl-2"
                    >
                      {dropdown.groups
                        .flatMap((group) => group.items)
                        .map((item) => (
                          <Link
                            key={item.label}
                            to={item.to}
                            onClick={closeMenus}
                            className={`flex items-center gap-3 px-2 py-2 text-sm text-foreground/75 hover:bg-secondary ${isCurrentPath(item.to) ? 'is-current' : ''}`}
                            aria-current={isCurrentPath(item.to) ? 'page' : undefined}
                          >
                            <item.icon className="h-4 w-4 text-navy" />
                            {item.label}
                          </Link>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
            {sectionLinks.map((section) => {
              const isCurrentSection = isHome && activeSection === section.id;
              return (
                <Link
                  key={section.id}
                  to={sectionTarget(section.id)}
                  onClick={closeMenus}
                  className={`border-b border-border/70 px-2 py-3 text-sm font-semibold text-navy ${isCurrentSection ? 'is-current' : ''}`}
                  aria-current={isCurrentSection ? 'location' : undefined}
                >
                  {section.label}
                </Link>
              );
            })}
            <div className="grid gap-2 pt-3">
              {user ? (
                <Button variant="gold" asChild>
                  <Link to={dashboardPath} onClick={closeMenus}>
                    Open Dashboard
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="outlineNavy" asChild>
                    <Link to="/auth" onClick={closeMenus}>
                      Sign in
                    </Link>
                  </Button>
                  <Button variant="gold" asChild>
                    <Link to={sectionTarget('contact')} onClick={closeMenus}>
                      Start a project
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
