"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle } from "lucide-react";

type Task = { id: string; title: string; done: boolean };

const seed: Task[] = [
  { id: "brand", title: "Upload brand kit (logo, colors, fonts)", done: false },
  { id: "access", title: "Grant social & website access", done: false },
  { id: "brief", title: "Complete content brief", done: true },
  { id: "calendar", title: "Approve posting calendar", done: false },
];

export default function OnboardingPage() {
  const [tasks, setTasks] = useState<Task[]>(seed);
  const progress = Math.round(
    (tasks.filter((t) => t.done).length / tasks.length) * 100
  );

  const toggle = (id: string) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );

  return (
    <div className="space-y-6">
      <Section title="Onboarding" subtitle="Track client setup completion" />
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Completion: <span className="font-medium">{progress}%</span>
            </div>
            <Button variant="outline" size="sm">Send Reminder</Button>
          </div>
          <ul className="space-y-2">
            {tasks.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => toggle(t.id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    {t.done ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground" />
                    )}
                    {t.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t.done ? "Completed" : "Pending"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}