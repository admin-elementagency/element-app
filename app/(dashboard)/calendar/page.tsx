"use client";
import React, { useMemo, useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Event = { id: string; date: string; title: string };

function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [title, setTitle] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  const monthStart = startOfMonth();
  const monthEnd = endOfMonth();
  const startDate = addDays(monthStart, -monthStart.getDay());
  const endDate = addDays(monthEnd, 6 - monthEnd.getDay());

  const days = useMemo(() => {
    const daysList = [];
    let day = startDate;
    while (day <= endDate) {
      daysList.push(new Date(day));
      day = addDays(day, 1);
    }
    return daysList;
  }, [startDate, endDate]);

  const addEvent = () => {
    if (!title) return;
    setEvents(prev => [...prev, {
      id: Math.random().toString(36).slice(2),
      date: selectedDate,
      title
    }]);
    setTitle("");
  };

  return (
    <div className="space-y-6">
      <Section title="Calendar" subtitle="Schedule and manage content" />
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex gap-2">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <Input
              placeholder="Event title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Button onClick={addEvent}>Add Event</Button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 font-medium text-gray-500">{day}</div>
            ))}
            {days.map((day, i) => {
              const dayStr = day.toISOString().slice(0, 10);
              const dayEvents = events.filter(e => e.date === dayStr);
              const isCurrentMonth = day.getMonth() === monthStart.getMonth();
              
              return (
                <div
                  key={i}
                  className={`p-2 min-h-[80px] border rounded ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'
                  }`}
                >
                  <div className="font-medium">{day.getDate()}</div>
                  {dayEvents.map(event => (
                    <div key={event.id} className="text-xs bg-blue-100 text-blue-800 p-1 rounded mt-1">
                      {event.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}