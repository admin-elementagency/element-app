"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Clock } from "lucide-react";

type Approval = {
  id: string;
  title: string;
  type: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
};

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<Approval[]>([
    { id: "1", title: "Instagram post - Product launch", type: "Social Media", status: "pending", submittedAt: "2024-01-15" },
    { id: "2", title: "Blog article - Industry trends", type: "Content", status: "approved", submittedAt: "2024-01-14" },
    { id: "3", title: "Email campaign - Newsletter", type: "Email", status: "rejected", submittedAt: "2024-01-13" }
  ]);

  const updateStatus = (id: string, status: "approved" | "rejected") => {
    setApprovals(prev => prev.map(item => 
      item.id === id ? { ...item, status } : item
    ));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "rejected": return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "text-green-600 bg-green-50";
      case "rejected": return "text-red-600 bg-red-50";
      default: return "text-yellow-600 bg-yellow-50";
    }
  };

  return (
    <div className="space-y-6">
      <Section title="Approvals" subtitle="Review and approve content" />
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            {approvals.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <h3 className="font-medium">{item.title}</h3>
                    <p className="text-sm text-gray-500">{item.type} • {item.submittedAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </span>
                  {item.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(item.id, "rejected")}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => updateStatus(item.id, "approved")}
                      >
                        Approve
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}