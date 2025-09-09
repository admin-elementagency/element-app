"use client";
import React from "react";
import Section from "@/components/dash/Section";
import StatCard from "@/components/dash/StatCard";
import { Users, Activity, CreditCard, BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";

const data = [
  { name: "Jan", posts: 12, clicks: 421 },
  { name: "Feb", posts: 14, clicks: 510 },
  { name: "Mar", posts: 18, clicks: 692 },
  { name: "Apr", posts: 16, clicks: 640 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <Section title="Analytics" subtitle="Performance across channels" />
      <div className="grid grid-cols-4 gap-3">
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Total Followers"
          value="12.4K"
          hint="+2.1% from last month"
        />
        <StatCard
          icon={<Activity className="h-4 w-4" />}
          label="Engagement Rate"
          value="4.2%"
          hint="+0.3% from last month"
        />
        <StatCard
          icon={<BarChart3 className="h-4 w-4" />}
          label="Total Posts"
          value="60"
          hint="This month"
        />
        <StatCard
          icon={<CreditCard className="h-4 w-4" />}
          label="Revenue"
          value="$2,340"
          hint="+12% from last month"
        />
      </div>
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Monthly Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <XAxis dataKey="name" />
              <YAxis />
              <Bar dataKey="posts" fill="#3b82f6" />
              <Bar dataKey="clicks" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}