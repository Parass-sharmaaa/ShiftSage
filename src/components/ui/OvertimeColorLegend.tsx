import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { getOvertimeColorScheme } from '@/utils/overtimeColorCoding';

interface OvertimeColorLegendProps {
  className?: string;
}

export function OvertimeColorLegend({ className }: OvertimeColorLegendProps) {
  const legendItems = [
    { label: '≤40 hours', hours: 35, description: 'Normal (no highlight)' },
    { label: '41-55 hours', hours: 48, description: 'Green bracket' },
    { label: '56-70 hours', hours: 63, description: 'Yellow bracket' },
    { label: '71-85 hours', hours: 78, description: 'Orange bracket' },
    { label: '>85 hours', hours: 90, description: 'Red bracket' },
  ];

  return (
    <div className={`flex flex-wrap items-center gap-3 text-sm ${className}`}>
      <span className="text-muted-foreground font-medium">Color Legend:</span>
      {legendItems.map((item) => {
        const colorScheme = getOvertimeColorScheme(item.hours);
        return (
          <div key={item.label} className="flex items-center gap-2">
            <Badge 
              variant={colorScheme.badgeVariant}
              className={`px-2 py-1 text-xs ${colorScheme.backgroundColor} ${colorScheme.textColor} ${colorScheme.borderColor} border`}
            >
              <Clock className="h-3 w-3 mr-1" />
              {item.label}
            </Badge>
            <span className="text-muted-foreground text-xs hidden sm:inline">
              ({item.description})
            </span>
          </div>
        );
      })}
      <div className="text-xs text-muted-foreground ml-2">
        <span className="font-medium">Note:</span> Shade intensity increases within each bracket
      </div>
    </div>
  );
}
