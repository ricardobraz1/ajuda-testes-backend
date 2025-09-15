"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PhoneCardSkeleton() {
  return (
    <Card className="w-72 bg-white border border-gray-200 rounded-2xl shadow-sm">
      <CardHeader className="space-y-2">
        <Skeleton className="h-4 w-24 rounded" />
        <Skeleton className="h-4 w-48 rounded" />
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3">
        <Skeleton className="h-36 w-40 rounded" />
        <div className="w-full space-y-2">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-10 w-full rounded-full" />
        <Skeleton className="h-3 w-28" />
      </CardContent>
    </Card>
  );
}
