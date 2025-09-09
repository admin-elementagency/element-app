"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Item = { id: string; title: string };

const seedTodo: Item[] = [
  { id: "a", title: "Outline 3/5/7 post themes" },
  { id: "b", title: "Shoot schedule for Dr. Smith" },
];

export default function PlannerPage() {
  const [todo, setTodo] = useState<Item[]>(seedTodo);
  const [doing, setDoing] = useState<Item[]>([]);
  const [done, setDone] = useState<Item[]>([]);

  const move = (from: Item[], to: Item[], id: string, setFrom: any, setTo: any) => {
    const item = from.find((x) => x.id === id);
    if (!item) return;
    setFrom(from.filter((x) => x.id !== id));
    setTo([item, ...to]);
  };

  const Col = ({ title, items, advance }: { title: string; items: Item[]; advance?: () => void }) => (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground flex items-center justify-between">
          {title}
          {advance && <Button variant="outline" size="sm" onClick={advance}>+</Button>}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="p-2 bg-gray-50 rounded text-sm">
              {item.title}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <Section title="Planner" subtitle="Kanban board for content workflow" />
      <div className="grid grid-cols-3 gap-4">
        <Col
          title="To Do"
          items={todo}
          advance={() => {
            if (todo.length > 0) {
              move(todo, doing, todo[0].id, setTodo, setDoing);
            }
          }}
        />
        <Col
          title="Doing"
          items={doing}
          advance={() => {
            if (doing.length > 0) {
              move(doing, done, doing[0].id, setDoing, setDone);
            }
          }}
        />
        <Col title="Done" items={done} />
      </div>
    </div>
  );
}