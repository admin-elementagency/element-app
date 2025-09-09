"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Download, DollarSign } from "lucide-react";

type Invoice = {
  id: string;
  date: string;
  amount: string;
  status: string;
  description: string;
};

export default function BillingPage() {
  const [invoices] = useState<Invoice[]>([
    { id: "INV-001", date: "2024-01-15", amount: "$299.00", status: "Paid", description: "Monthly subscription" },
    { id: "INV-002", date: "2023-12-15", amount: "$299.00", status: "Paid", description: "Monthly subscription" },
    { id: "INV-003", date: "2023-11-15", amount: "$299.00", status: "Paid", description: "Monthly subscription" }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid": return "text-green-600 bg-green-50";
      case "Pending": return "text-yellow-600 bg-yellow-50";
      case "Overdue": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="space-y-6">
      <Section title="Billing" subtitle="Manage payments and invoices" />
      
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Current Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">Pro Plan</div>
            <div className="text-sm text-muted-foreground">$299/month</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Next Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">Feb 15</div>
            <div className="text-sm text-muted-foreground">$299.00</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-semibold">•••• 4242</div>
            <div className="text-sm text-muted-foreground">Expires 12/25</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left p-3">Invoice</th>
                <th className="text-left p-3">Date</th>
                <th className="text-left p-3">Description</th>
                <th className="text-left p-3">Amount</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{invoice.id}</td>
                  <td className="p-3">{invoice.date}</td>
                  <td className="p-3">{invoice.description}</td>
                  <td className="p-3">{invoice.amount}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}