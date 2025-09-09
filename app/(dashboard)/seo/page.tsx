"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, TrendingUp, Eye } from "lucide-react";

type Keyword = {
  id: string;
  term: string;
  volume: number;
  difficulty: string;
  position: number;
};

export default function SEOPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([
    { id: "1", term: "digital marketing", volume: 12000, difficulty: "Medium", position: 15 },
    { id: "2", term: "social media strategy", volume: 8500, difficulty: "High", position: 8 },
    { id: "3", term: "content creation", volume: 15000, difficulty: "Low", position: 3 }
  ]);
  const [newKeyword, setNewKeyword] = useState("");

  const addKeyword = () => {
    if (!newKeyword) return;
    setKeywords(prev => [...prev, {
      id: Math.random().toString(36).slice(2),
      term: newKeyword,
      volume: Math.floor(Math.random() * 20000),
      difficulty: ["Low", "Medium", "High"][Math.floor(Math.random() * 3)],
      position: Math.floor(Math.random() * 50) + 1
    }]);
    setNewKeyword("");
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Low": return "text-green-600 bg-green-50";
      case "Medium": return "text-yellow-600 bg-yellow-50";
      case "High": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="space-y-6">
      <Section title="SEO" subtitle="Search engine optimization tracking" />
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Search className="h-8 w-8 mx-auto text-blue-600 mb-2" />
            <div className="text-2xl font-bold">1,247</div>
            <div className="text-sm text-gray-600">Total Keywords</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto text-green-600 mb-2" />
            <div className="text-2xl font-bold">68</div>
            <div className="text-sm text-gray-600">Avg. Position</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="h-8 w-8 mx-auto text-purple-600 mb-2" />
            <div className="text-2xl font-bold">12.4K</div>
            <div className="text-sm text-gray-600">Monthly Visits</div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add new keyword"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
            />
            <Button onClick={addKeyword}>Add</Button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left p-3">Keyword</th>
                <th className="text-left p-3">Volume</th>
                <th className="text-left p-3">Difficulty</th>
                <th className="text-left p-3">Position</th>
              </tr>
            </thead>
            <tbody>
              {keywords.map((keyword) => (
                <tr key={keyword.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{keyword.term}</td>
                  <td className="p-3">{keyword.volume.toLocaleString()}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${getDifficultyColor(keyword.difficulty)}`}>
                      {keyword.difficulty}
                    </span>
                  </td>
                  <td className="p-3">#{keyword.position}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}