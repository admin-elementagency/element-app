"use client";
import React, { useState } from "react";
import Section from "@/components/dash/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, FileText, Image } from "lucide-react";

type Asset = {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
};

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([
    { id: "1", name: "brand-logo.png", type: "image", size: "2.4 MB", uploadedAt: "2024-01-15" },
    { id: "2", name: "content-brief.pdf", type: "document", size: "1.2 MB", uploadedAt: "2024-01-14" }
  ]);

  const getIcon = (type: string) => {
    if (type === "image") return <Image className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <Section title="Assets" subtitle="Manage client files and resources" />
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
            <p className="text-sm text-gray-600">Drag and drop files here, or click to browse</p>
            <Button variant="outline" className="mt-2">Choose Files</Button>
          </div>
          <div className="space-y-2">
            {assets.map((asset) => (
              <div key={asset.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getIcon(asset.type)}
                  <div>
                    <p className="font-medium">{asset.name}</p>
                    <p className="text-sm text-gray-500">{asset.size} • {asset.uploadedAt}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">Download</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}