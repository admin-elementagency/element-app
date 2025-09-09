"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Cred = {
  id: string;
  service: string;
  username: string;
  password: string;
  updatedAt: string;
};

export default function CredentialsPage() {
  const [rows, setRows] = useState<Cred[]>([
    { id: "1", service: "Instagram", username: "handle", password: "******", updatedAt: "2024-01-15" }
  ]);
  const [form, setForm] = useState<Partial<Cred>>({});

  const add = () => {
    if (!form.service) return;
    setRows((r) => [
      { id: Math.random().toString(36).slice(2), service: form.service!, username: form.username || "", password: form.password || "", updatedAt: new Date().toISOString().slice(0,10) },
      ...r
    ]);
    setForm({});
  };

  return (
    <div className="space-y-6">
      <Section title="Credentials" subtitle="Store and update client access" />
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex gap-2">
            <Input placeholder="Service" value={form.service || ""} onChange={(e) => setForm({...form, service: e.target.value})} />
            <Input placeholder="Username" value={form.username || ""} onChange={(e) => setForm({...form, username: e.target.value})} />
            <Input placeholder="Password" type="password" value={form.password || ""} onChange={(e) => setForm({...form, password: e.target.value})} />
            <Button onClick={add}>Add</Button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left p-3">Service</th>
                <th className="text-left p-3">Username</th>
                <th className="text-left p-3">Password</th>
                <th className="text-left p-3">Updated</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="p-3">{r.service}</td>
                  <td className="p-3">{r.username}</td>
                  <td className="p-3">{r.password}</td>
                  <td className="p-3">{r.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}