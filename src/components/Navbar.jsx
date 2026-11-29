'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { AnimatePresence, motion } from 'motion/react';
import { LayoutDashboard, LogOut, Menu, Moon, Settings, Sun, X } from 'lucide-react';
import { GiCampCookingPot } from 'react-icons/gi';
import useAuth from '../hooks/useAuth';
import useRole from '../hooks/useRole';
import { isAdminRole } from '../utils/roles';
import Sidebar from './Sidebar';
import UserSidebar from './UserDashboard/UserSidebar';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const subscribeToTheme = (onThemeChange) => {
  window.addEventListener('storage', onThemeChange);
  window.addEventListener('dining-theme-change', onThemeChange);
  return () => {
    window.removeEventListener('storage', onThemeChange);
    window.removeEventListener('dining-theme-change', onThemeChange);
  };
};

const getThemeSnapshot = () => window.localStorage.getItem('dining-theme') === 'dark' ? 'dark' : 'bumblebee';
const getServerThemeSnapshot = () => 'bumblebee';
const MotionDiv = motion.div;

const Navbar = () => {
  const { user, loading, signOutUser } = useAuth();
  const { role } = useRole();
  const pathname = usePathname();
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(false);
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const isAdminDashboard = pathname?.startsWith('/admin-dashboard');
  const isUserDashboard = pathname?.startsWith('/user-dashboard');
  const dashboardMenuLabel = isAdminDashboard ? 'Manager menu' : 'User menu';
  const DashboardSidebar = isAdminDashboard ? Sidebar : UserSidebar;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'bumblebee' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem('dining-theme', nextTheme);
    window.dispatchEvent(new Event('dining-theme-change'));
  };

  const logOut = async () => {
    await signOutUser();
    toast.success('Logged out successfully');
    setDashboardMenuOpen(false);
  };

  return (
    <div className="sticky top-0 z-50 w-full">
      <nav className="relative flex w-full items-center justify-between bg-card/90 px-3 py-2 shadow-sm backdrop-blur-md sm:px-4">
        <div className="flex items-center gap-2">
          {(isAdminDashboard || isUserDashboard) && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setDashboardMenuOpen(true)}
              aria-label={`Open ${dashboardMenuLabel}`}
            >
              <Menu size={22} />
            </Button>
          )}

          <Link href="/" onClick={() => setDashboardMenuOpen(false)} className="flex items-center gap-3 transition-transform hover:scale-105">
            <div className="rounded-md bg-primary p-2 text-primary-foreground">
              <GiCampCookingPot size={28} />
            </div>
            <div className="hidden flex-col sm:flex">
              <span className="text-[10px] font-black uppercase leading-none tracking-widest text-primary">Township</span>
              <span className="text-xl font-bold tracking-tight">Dining</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </Button>

          {loading ? (
            <div className="h-10 w-24 animate-pulse rounded-xl bg-muted opacity-50" aria-label="Loading account" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" className="h-auto rounded-full bg-muted/80 p-2 hover:bg-muted">
                  <span className="hidden px-2 text-sm font-semibold md:block">{user.email}</span>
                  <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-neutral text-xs font-bold text-primary-foreground">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="User profile" className="size-full object-cover" />
                    ) : (
                      user.email?.charAt(0).toUpperCase()
                    )}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Signed in as</p>
                  <p className="truncate text-xs font-bold">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdminRole(role) && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin-dashboard"><Settings size={18} /> Manager Dashboard</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/user-dashboard"><LayoutDashboard size={18} /> User Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={logOut}>
                  <LogOut size={18} /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="lg" className="rounded-xl px-8 font-bold shadow-lg shadow-primary/20">
              <Link href="/login">Login</Link>
            </Button>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {(isAdminDashboard || isUserDashboard) && dashboardMenuOpen && (
          <MotionDiv
            className="fixed inset-0 z-[70] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/50"
              onClick={() => setDashboardMenuOpen(false)}
              aria-label={`Close ${dashboardMenuLabel}`}
            />
            <MotionDiv
              className="relative h-full w-72 max-w-[86vw] overflow-hidden bg-background text-foreground shadow-2xl"
              initial={{ x: -24 }}
              animate={{ x: 0 }}
              exit={{ x: -24 }}
            >
              <div className="sticky top-0 z-10 flex justify-end border-b border-border bg-card p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setDashboardMenuOpen(false)}
                  aria-label={`Close ${dashboardMenuLabel}`}
                >
                  <X size={18} />
                </Button>
              </div>
              <DashboardSidebar onNavigate={() => setDashboardMenuOpen(false)} />
            </MotionDiv>
          </MotionDiv>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;
