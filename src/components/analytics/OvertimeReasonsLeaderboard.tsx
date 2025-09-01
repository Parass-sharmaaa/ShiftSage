"use client"

import React, { useState, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Trophy, Medal, Award, Target, TrendingUp } from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { useOvertimeReasonsAnalytics } from "@/hooks/useOvertimeReasonsAnalytics"
import ExportButton from "@/components/ui/ExportButton"
import { cn } from "@/lib/utils"

interface OvertimeReasonsLeaderboardProps {
  className?: string
  startDate?: string
  endDate?: string
}

interface OvertimeReasonsLeaderboardHandle {
  download: () => void;
}



const OvertimeReasonsLeaderboard = forwardRef<OvertimeReasonsLeaderboardHandle, OvertimeReasonsLeaderboardProps>(
  function OvertimeReasonsLeaderboard({ className, startDate, endDate }, ref) {
    const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
    const { reasonsAnalytics, departments, isLoading, error } = useOvertimeReasonsAnalytics({ 
      selectedDepartment, 
      startDate, 
      endDate 
    });

    // Prepare leaderboard data
    const leaderboardData = useMemo(() => {
      if (!reasonsAnalytics?.length) return [];

      return reasonsAnalytics
        .slice(0, 5) // Top 5 only
        .map((item, index) => ({
          rank: index + 1,
          category: item.category,
          reason: item.reason,
          count: item.count,
          percentage: item.percentage,
          color: getColorForRank(index + 1)
        }));
    }, [reasonsAnalytics]);

    // Get color based on rank
    function getColorForRank(rank: number): string {
      switch (rank) {
        case 1: return "bg-gradient-to-r from-yellow-400 to-orange-500 text-white"; // Gold
        case 2: return "bg-gradient-to-r from-gray-300 to-gray-500 text-white"; // Silver
        case 3: return "bg-gradient-to-r from-orange-400 to-red-500 text-white"; // Bronze
        case 4: return "bg-gradient-to-r from-blue-400 to-blue-600 text-white"; // Blue
        case 5: return "bg-gradient-to-r from-green-400 to-green-600 text-white"; // Green
        default: return "bg-gradient-to-r from-gray-400 to-gray-600 text-white";
      }
    }

    // Get icon based on rank
    function getRankIcon(rank: number) {
      switch (rank) {
        case 1: return <Trophy className="h-5 w-5" />;
        case 2: return <Medal className="h-5 w-5" />;
        case 3: return <Award className="h-5 w-5" />;
        default: return <Target className="h-4 w-4" />;
      }
    }

    // Calculate filtered total
    const filteredTotal = useMemo(() => {
      return reasonsAnalytics.reduce((sum, item) => sum + item.count, 0);
    }, [reasonsAnalytics]);

    // Handle CSV download
    const handleDownload = () => {
      if (!leaderboardData.length) return;

      const headers = ["Rank", "Category", "Reason", "Count", "Percentage", "Department Filter"];
      const csvData = leaderboardData.map(item => [
        item.rank.toString(),
        item.category,
        item.reason,
        item.count.toString(),
        `${item.percentage.toFixed(1)}%`,
        selectedDepartment === "all" ? "All Departments" : selectedDepartment
      ]);

      const csvContent = [
        headers.join(","),
        ...csvData.map(row => row.join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `overtime_reasons_leaderboard_${selectedDepartment}_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    useImperativeHandle(ref, () => ({
      download: handleDownload
    }));

    return (
      <Card className={className}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex flex-col space-y-1">
            <CardTitle className="text-lg font-semibold">Top Overtime Reasons</CardTitle>
            <CardDescription>Most common reasons causing overtime</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <ExportButton 
              onClick={handleDownload} 
              disabled={!leaderboardData.length || isLoading} 
            />
          </div>
        </CardHeader>
        <CardContent>
          {/* Department Filter */}
          <div className="mb-4">
            <label className="text-sm font-medium text-foreground mb-2 block">
              Department Filter
            </label>
            <Select
              value={selectedDepartment}
              onValueChange={setSelectedDepartment}
              disabled={isLoading || departments.length === 0}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select department..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((department) => (
                  <SelectItem key={department} value={department}>
                    {department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="h-16 bg-muted rounded-lg" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="h-72 flex flex-col items-center justify-center text-center text-muted-foreground">
              <Target className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">Error loading data</p>
              <p className="text-sm max-w-xs">{error}</p>
            </div>
          ) : leaderboardData.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-center text-muted-foreground">
              <Trophy className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No overtime reasons data</p>
              <p className="text-sm max-w-xs">
                {selectedDepartment === "all" 
                  ? "No overtime requests with reasons found"
                  : `No overtime requests found for ${selectedDepartment} department`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaderboardData.map((item, index) => (
                <div
                  key={`${item.category}-${item.reason}`}
                  className={cn(
                    "relative p-4 rounded-lg border transition-all duration-200 hover:shadow-md",
                    index === 0 && "ring-2 ring-yellow-400 ring-opacity-50",
                    index === 1 && "ring-2 ring-gray-400 ring-opacity-50",
                    index === 2 && "ring-2 ring-orange-400 ring-opacity-50"
                  )}
                >
                  <div className="flex items-center justify-between">
                    {/* Left side: Rank and content */}
                    <div className="flex items-center space-x-4 flex-1">
                      {/* Rank badge */}
                      <div className={cn(
                        "flex items-center justify-center w-12 h-12 rounded-full text-white font-bold text-lg shadow-lg",
                        item.color
                      )}>
                        <div className="flex items-center justify-center">
                          {item.rank <= 3 ? getRankIcon(item.rank) : item.rank}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground truncate">
                            {item.reason.length > 30 ? `${item.reason.substring(0, 30)}...` : item.reason}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {item.category}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {item.percentage.toFixed(1)}% of all reasons
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right side: Count */}
                    <div className="flex flex-col items-end">
                      <div className="text-2xl font-bold text-foreground">
                        {item.count}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        occurrences
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={cn(
                          "h-2 rounded-full transition-all duration-500",
                          item.rank === 1 && "bg-gradient-to-r from-yellow-400 to-orange-500",
                          item.rank === 2 && "bg-gradient-to-r from-gray-300 to-gray-500",
                          item.rank === 3 && "bg-gradient-to-r from-orange-400 to-red-500",
                          item.rank === 4 && "bg-gradient-to-r from-blue-400 to-blue-600",
                          item.rank === 5 && "bg-gradient-to-r from-green-400 to-green-600"
                        )}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        {leaderboardData.length > 0 && (
          <CardFooter className="flex-col items-start gap-2 text-sm">
            <div className="flex gap-2 leading-none font-medium">
              Top reason accounts for {leaderboardData[0]?.percentage.toFixed(1)}% of all overtime reasons
              <TrendingUp className="h-4 w-4" />
            </div>
            <div className="text-muted-foreground leading-none">
              Showing top 5 reasons from {filteredTotal} total requests
              {selectedDepartment !== "all" && ` in ${selectedDepartment} department`}
            </div>
          </CardFooter>
        )}
      </Card>
    );
  }
);

export default OvertimeReasonsLeaderboard;
