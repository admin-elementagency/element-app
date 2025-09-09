"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Post = {
  id: string;
  title: string;
  platform: string;
  scheduledDate: string;
  status: string;
};

export default function SocialPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));

  const add = () => {
    if (!title) return;
    setPosts((p)=>[{ id: Math.random().toString(36).slice(2), platform: "Instagram", title, scheduledDate: date, status: "Scheduled" }, ...p]);
    setTitle("");
  };

  return (
    <div className="space-y-6">
      <Section title="Social" subtitle="Queue & performance" />
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex gap-2">
            <Input type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
            <Input placeholder="Post title" value={title} onChange={(e)=>setTitle(e.target.value)} />
            <Button onClick={add}>Schedule</Button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left p-3">Platform</th>
                <th className="text-left p-3">Title</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-b last:border-0">
                  <td className="p-3">{post.platform}</td>
                  <td className="p-3">{post.title}</td>
                  <td className="p-3">{post.scheduledDate}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-full text-xs">
                      {post.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {posts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No posts scheduled yet. Add your first post above.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}