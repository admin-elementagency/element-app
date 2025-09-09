'use client'

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Home, ListChecks, Link2, FolderKanban, Calendar as CalIcon, LayoutGrid,
  BadgeCheck, BarChart3, Globe, Users, CreditCard, Settings as SettingsIcon,
  Moon, Sun
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';

const EA_YELLOW = '#F2C94C';

interface SidebarLinkProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
  active?: boolean;
  collapsed?: boolean;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ icon: Icon, label, href, active, collapsed }) => (
  <Link
    href={href}
    className={`flex items-center ${collapsed ? 'justify-center' : 'justify-start'} gap-3 px-3 py-2 rounded-lg text-sm w-full text-left hover:bg-[var(--ea-yellow)]/15 transition-all duration-200 ${
      active ? 'bg-[var(--ea-yellow)]/20 text-foreground' : 'text-muted-foreground'
    }`}
  >
    <Icon className="h-4 w-4" />
    <span
      className={`${
        collapsed ? 'opacity-0 pointer-events-none w-0' : 'opacity-100 w-auto'
      } transition-all duration-200 whitespace-nowrap overflow-hidden`}
    >
      {label}
    </span>
  </Link>
);

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="rounded-full bg-[var(--ea-yellow)]/20 text-[var(--ea-yellow)] px-2.5 py-1 text-xs font-medium">
    {children}
  </span>
);

const clientsSeed = [
  { id: '1', name: 'Acme Corp' },
  { id: '2', name: 'TechStart Inc' },
  { id: '3', name: 'Global Solutions' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [navCollapsed, setNavCollapsed] = useState(true);
  const [clientFilter, setClientFilter] = useState('all');
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();

  const nav = [
    { key: 'overview', label: 'Overview', icon: Home, href: '/overview' },
    { key: 'onboarding', label: 'Onboarding', icon: ListChecks, href: '/onboarding' },
    { key: 'credentials', label: 'Credentials', icon: Link2, href: '/credentials' },
    { key: 'assets', label: 'Assets', icon: FolderKanban, href: '/assets' },
    { key: 'calendar', label: 'Calendar', icon: CalIcon, href: '/calendar' },
    { key: 'planner', label: 'Planner', icon: LayoutGrid, href: '/planner' },
    { key: 'approvals', label: 'Approvals', icon: BadgeCheck, href: '/approvals' },
    { key: 'analytics', label: 'Analytics', icon: BarChart3, href: '/analytics' },
    { key: 'seo', label: 'SEO', icon: Globe, href: '/seo' },
    { key: 'social', label: 'Social', icon: Users, href: '/social' },
    { key: 'billing', label: 'Billing', icon: CreditCard, href: '/billing' },
    { key: 'settings', label: 'Settings', icon: SettingsIcon, href: '/settings' },
  ];

  return (
    <div
      style={{ '--ea-yellow': EA_YELLOW } as React.CSSProperties}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="flex min-h-screen">
        <aside
          onMouseEnter={() => setNavCollapsed(false)}
          onMouseLeave={() => setNavCollapsed(true)}
          className={`border-r p-3 space-y-2 bg-card/40 transition-all duration-200 ${
            navCollapsed ? 'w-16' : 'w-64'
          }`}
        >
          <div className={`flex items-center ${navCollapsed ? 'justify-center' : 'justify-between'} mb-2`}>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-[var(--ea-yellow)]" />
              <span className={`${navCollapsed ? 'hidden' : 'block'} text-sm font-semibold`}>
                Element Internal
              </span>
            </div>
          </div>
          
          <div className="space-y-1">
            {nav.map((item) => (
              <SidebarLink
                key={item.key}
                icon={item.icon}
                label={item.label}
                href={item.href}
                active={pathname === item.href}
                collapsed={navCollapsed}
              />
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t space-y-2">
            <select
              className={`w-full text-sm border rounded px-2 py-1 bg-background ${
                navCollapsed ? 'opacity-0 pointer-events-none' : ''
              }`}
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
            >
              <option value="all">All Clients</option>
              {clientsSeed.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            
            <Button
              variant="outline"
              size="sm"
              className={`w-full ${navCollapsed ? 'px-2' : ''}`}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {navCollapsed ? (
                theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />
              ) : (
                theme === 'light' ? 'Dark Mode' : 'Light Mode'
              )}
            </Button>
          </div>
        </aside>
        
        <main className="flex-1 p-4 md:p-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-semibold">Team Dashboard</h1>
              <Pill>Internal</Pill>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline">Add Client</Button>
              <Button className="bg-[var(--ea-yellow)] text-black hover:opacity-90">
                New Task
              </Button>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
