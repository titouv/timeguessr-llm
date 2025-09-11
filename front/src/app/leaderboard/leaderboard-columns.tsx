"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProviderLogo } from "@/components/ProviderLogo";

// Define the data type for leaderboard entries
export type LeaderboardEntry = {
  rank: number;
  model: string;
  organization: string;
  isOpenSource: boolean;
  averageScore: number;
  medianScore: number;
  averageYearDiff: number;
  averageDistance: number;
  perfectYears: number;
  perfectLocations: number;
  totalResults: number;
  averageGenerationTimeMs: number;
  locationAccuracy: number;
  yearMAE: number;
  decadeAccuracy: number;
};

export const columns: ColumnDef<LeaderboardEntry>[] = [
  {
    accessorKey: "rank",
    header: "#",
    cell: ({ row }) => {
      const rank = row.getValue("rank") as number;
      return (
        <div className="flex items-center space-x-2">
          {rank === 1 && <Trophy className="h-4 w-4 text-yellow-500" />}
          {rank === 2 && <Trophy className="h-4 w-4 text-gray-400" />}
          {rank === 3 && <Trophy className="h-4 w-4 text-amber-600" />}
          <span className="font-semibold text-foreground">#{rank}</span>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "model",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Model
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const model = row.getValue("model") as string;
      const organization = row.original.organization;
      const isOpenSource = row.original.isOpenSource;
      return (
        <div className="font-medium text-foreground flex items-center gap-2">
          <ProviderLogo
            providerId={organization}
            size={24}
            className="flex-shrink-0"
          />
          <span>{model}</span>
          {isOpenSource && (
            <Badge
              variant="outline"
              className="text-xs bg-green-50 text-green-700 border-green-200"
            >
              Open Source
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "organization",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Provider
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: "averageScore",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Avg Score
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const score = row.getValue("averageScore") as number;
      return (
        <div className="text-right font-bold text-green-600">
          {score.toFixed(0)}
        </div>
      );
    },
  },
  {
    accessorKey: "medianScore",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Median Score
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const score = row.getValue("medianScore") as number;
      return (
        <div className="text-right text-foreground">{score.toFixed(0)}</div>
      );
    },
  },
  {
    accessorKey: "averageYearDiff",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Avg Year Diff
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const diff = row.getValue("averageYearDiff") as number;
      return (
        <div className="text-right text-foreground">{diff.toFixed(1)}</div>
      );
    },
  },
  {
    accessorKey: "averageDistance",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Avg Distance (km)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const distance = row.getValue("averageDistance") as number;
      return (
        <div className="text-right text-foreground">{distance.toFixed(1)}</div>
      );
    },
  },
  {
    accessorKey: "perfectYears",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Perfect Years
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const perfect = row.getValue("perfectYears") as number;
      return (
        <div className="text-right font-semibold text-green-600">{perfect}</div>
      );
    },
  },
  {
    accessorKey: "perfectLocations",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Perfect Locations
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const perfect = row.getValue("perfectLocations") as number;
      return (
        <div className="text-right font-semibold text-green-600">{perfect}</div>
      );
    },
  },
  {
    accessorKey: "averageGenerationTimeMs",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Avg Gen Time (s)
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const timeMs = row.getValue("averageGenerationTimeMs") as number;
      const timeSeconds = timeMs / 1000;
      return (
        <div className="text-right text-foreground">
          {timeSeconds.toFixed(2)}
        </div>
      );
    },
  },
  {
    accessorKey: "totalResults",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-semibold"
        >
          Total Results
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const results = row.getValue("totalResults") as number;
      return <div className="text-right text-foreground">{results}</div>;
    },
  },
];
