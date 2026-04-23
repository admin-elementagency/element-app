'use client'

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Home, ListChecks, Link2, FolderKanban, Calendar as CalIcon, LayoutGrid,
  BadgeCheck, BarChart3, Sparkles, Globe, Users, CreditCard, Settings as SettingsIcon,
  Activity, AlertTriangle, Building2, TrendingUp, Moon, Sun, ScanFace
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

const EA_YELLOW = "#F2C94C";

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="rounded-full bg-[var(--ea-yellow)]/20 text-[var(--ea-yellow)] px-2.5 py-1 text-xs font-medium">{children}</span>
);

const SectionTitle: React.FC<{ title: string; subtitle?: string; right?: React.ReactNode }> = ({ title, subtitle, right }) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      <h2 className="text-xl md:text-2xl font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
    </div>
    {right}
  </div>
);

const Stat: React.FC<{ icon: any; label: string; value: string; hint?: string }> = ({ icon: Icon, label, value, hint }) => (
  <Card>
    <CardContent className="p-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-[var(--ea-yellow)]/20 text-[var(--ea-yellow)]">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-xl font-semibold">{value}</div>
          {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
        </div>
      </div>
    </CardContent>
  </Card>
);

const SidebarLink: React.FC<{ icon: any; label: string; active?: boolean; onClick?: () => void; collapsed?: boolean }> = ({ icon: Icon, label, active, onClick, collapsed }) => (
  <button
    onClick={onClick}
    className={`flex items-center ${collapsed ? "justify-center" : "justify-start"} gap-3 px-3 py-2 rounded-lg text-sm w-full text-left hover:bg-[var(--ea-yellow)]/15 ${active ? "bg-[var(--ea-yellow)]/20 text-foreground" : "text-muted-foreground"}`}
  >
    <Icon className="h-4 w-4" />
    <span className={`${collapsed ? "opacity-0 pointer-events-none w-0" : "opacity-100 w-auto"} transition-opacity duration-150 whitespace-nowrap overflow-hidden`}>{label}</span>
  </button>
);

const clientsSeed = [
  { id: '1', name: 'Acme Corp' },
  { id: '2', name: 'TechStart Inc' },
  { id: '3', name: 'Global Solutions' },
];

const OverviewInternal = ({ clientFilter }: { clientFilter: string }) => (
  <div className="space-y-6">
    <SectionTitle 
      title="Overview" 
      subtitle="Your agency performance at a glance"
    />
    
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Stat
        icon={Building2}
        label="Active Clients"
        value="18"
        hint="3 new this month"
      />
      <Stat
        icon={Activity}
        label="Tasks Completed"
        value="247"
        hint="This month"
      />
      <Stat
        icon={TrendingUp}
        label="Revenue"
        value="$67,000"
        hint="June 2024"
      />
      <Stat
        icon={AlertTriangle}
        label="Pending Approvals"
        value="12"
        hint="Requires attention"
      />
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates across all clients</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {[
            { client: 'Acme Corp', action: 'Content approved for Instagram post', time: '2 hours ago' },
            { client: 'TechStart Inc', action: 'New asset uploaded to media library', time: '4 hours ago' },
            { client: 'Global Solutions', action: 'Onboarding task completed', time: '6 hours ago' },
          ].map((activity, index) => (
            <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="h-2 w-2 rounded-full bg-[var(--ea-yellow)]" />
              <div className="flex-1">
                <div className="text-sm font-medium">{activity.client}</div>
                <div className="text-sm text-muted-foreground">{activity.action}</div>
              </div>
              <div className="text-xs text-muted-foreground">{activity.time}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default function ElementInternalDashboardVisual() {
  const [section, setSection] = useState("overview");
  const [navCollapsed, setNavCollapsed] = useState(true);
  const [clientFilter, setClientFilter] = useState("all");
  const [theme, setTheme] = useState<'light'|'dark'>("light");

  const nav = [
    { key: 'overview', label: 'Overview', icon: Home },
    { key: 'onboarding', label: 'Onboarding', icon: ListChecks },
    { key: 'credentials', label: 'Credentials', icon: Link2 },
    { key: 'assets', label: 'Assets', icon: FolderKanban },
    { key: 'calendar', label: 'Calendar', icon: CalIcon },
    { key: 'planner', label: 'Planner', icon: LayoutGrid },
    { key: 'approvals', label: 'Approvals', icon: BadgeCheck },
    { key: 'analytics', label: 'Analytics', icon: BarChart3 },
    { key: 'seo', label: 'SEO', icon: Globe },
    { key: 'social', label: 'Social', icon: Users },
    { key: 'billing', label: 'Billing', icon: CreditCard },
    { key: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const render = () => {
    if (section === 'overview') return <OverviewInternal clientFilter={clientFilter} />;
    return (
      <div className="space-y-6">
        <SectionTitle 
          title={nav.find(n => n.key === section)?.label || 'Page'} 
          subtitle={`${nav.find(n => n.key === section)?.label} dashboard coming soon...`}
        />
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-4xl mb-4">🚧</div>
            <h3 className="text-lg font-medium mb-2">Under Construction</h3>
            <p className="text-muted-foreground">
              This {nav.find(n => n.key === section)?.label.toLowerCase()} page is being built.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div style={{ "--ea-yellow": EA_YELLOW } as React.CSSProperties} className={`min-h-screen ${theme === 'dark' ? 'dark' : ''}`}>
      <div className="flex min-h-screen bg-background text-foreground">
        <aside
          onMouseEnter={() => setNavCollapsed(false)}
          onMouseLeave={() => setNavCollapsed(true)}
          className={`border-r p-3 space-y-2 bg-card/40 transition-all duration-200 ${navCollapsed ? 'w-16' : 'w-64'}`}
        >
          <div className={`flex items-center ${navCollapsed ? 'justify-center' : 'justify-between'} mb-2`}>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-[var(--ea-yellow)]" />
              <span className={`${navCollapsed ? 'hidden' : 'block'} text-sm font-semibold`}>Element Internal</span>
            </div>
          </div>
          <div className="space-y-1">
            {nav.map(i => (
              <SidebarLink key={i.key} icon={i.icon} label={i.label} active={section === i.key} onClick={() => setSection(i.key)} collapsed={navCollapsed} />
            ))}
          </div>
          <div className="mt-4 pt-4 border-t space-y-2">
            <select className={`w-full text-sm border rounded px-2 py-1 ${navCollapsed ? 'opacity-0 pointer-events-none' : ''}`} value={clientFilter} onChange={e => setClientFilter(e.target.value)}>
              <option value="all">All Clients</option>
              {clientsSeed.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
            <Button variant="outline" size="sm" className="w-full" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              {!navCollapsed && <span className="ml-2">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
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
              <Link href="/face-scanner">
                <Button variant="outline">
                  <ScanFace className="h-4 w-4" /> Face Scanner
                </Button>
              </Link>
              <Button variant="outline">Add Client</Button>
              <Button className="bg-[var(--ea-yellow)] text-black hover:opacity-90">New Task</Button>
            </div>
          </div>
          {render()}
        </main>
      </div>
    </div>
  );
}
