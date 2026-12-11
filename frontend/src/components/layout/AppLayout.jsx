import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  Building2,
  Bot,
  Network,
  BarChart3,
  ShieldCheck,
  LogOut,
  LogIn,
  Menu,
  X,
  Database,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from './Logo';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

export function AppLayout({ children, title, subtitle }) {
  const { user, logout, systemStatus } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    ...(user ? [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] : []),
    { to: '/doctors', label: 'Doctor Discovery', icon: Stethoscope },
    { to: '/hospitals', label: 'Hospital Discovery', icon: Building2 },
    { to: '/assistant', label: 'AI Assistant', icon: Bot },
    { to: '/explorer', label: 'Graph Explorer', icon: Network },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin Console', icon: ShieldCheck }] : []),
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isNeo4jLive = systemStatus?.database?.connected;

  return (
    <div className="min-h-screen bg-[#f4f9fd] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-sky-100 z-30">
        <div className="h-16 flex items-center px-5 border-b border-sky-100">
          <Logo to="/" />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-navy-800 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-sky-50 hover:text-navy-800'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sky-100 space-y-3">
          <div className="rounded-xl bg-sky-50/80 border border-sky-100 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-navy-800">
              <Database className="h-3.5 w-3.5 text-teal-600" />
              <span>{isNeo4jLive ? 'Neo4j Live Connected' : 'Demo Graph Mode'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
              {isNeo4jLive
                ? 'Executing live Cypher queries on Neo4j.'
                : 'Using connected demo graph dataset. Configure NEO4J_URI for live DB.'}
            </p>
          </div>

          {user ? (
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-navy-800 truncate">{user.name}</p>
                <p className="text-[11px] text-slate-500 capitalize">{user.role}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                <LogOut className="h-4 w-4 text-slate-500" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1">
                <Link to="/login">
                  <LogIn className="h-3.5 w-3.5" /> Login
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link to="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-navy-900/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col p-4 shadow-xl z-10">
            <div className="flex items-center justify-between pb-4 border-b border-sky-100">
              <Logo to="/" size="sm" />
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        isActive ? 'bg-navy-800 text-white' : 'text-slate-600 hover:bg-sky-50'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            {user ? (
              <Button variant="outline" onClick={handleLogout} className="w-full">
                <LogOut className="h-4 w-4" /> Logout ({user.name})
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-sky-100 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-navy-800 hover:bg-sky-50"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {title && <h1 className="font-display text-lg sm:text-xl font-bold text-navy-800 truncate">{title}</h1>}
              {subtitle && <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Badge variant={isNeo4jLive ? 'verified' : 'cyan'} className="hidden sm:inline-flex">
              <Database className="h-3 w-3" />
              {isNeo4jLive ? 'Neo4j Connected' : 'Demo Graph Mode'}
            </Badge>
            {user ? (
              <Badge variant="default" className="capitalize">
                {user.role}: {user.name.split(' ')[0]}
              </Badge>
            ) : (
              <Button asChild size="sm" variant="accent">
                <Link to="/login">Sign In</Link>
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
