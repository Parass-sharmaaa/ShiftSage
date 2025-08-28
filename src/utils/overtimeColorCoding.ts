/**
 * Utility functions for color coding overtime data based on hours worked
 * Uses strict brackets with density-based shading and theme-aware colors
 */

export interface OvertimeColorScheme {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  badgeVariant: 'default' | 'secondary' | 'destructive' | 'outline';
}

/**
 * Get row background color based on overtime hours with density-based shading
 * @param hours - Number of overtime hours worked
 * @param isDarkMode - Whether dark mode is active
 * @returns HSL color string or empty string for no highlight
 */
export function getRowColor(hours: number, isDarkMode: boolean): string {
  let baseColor: string;
  let min = 0, max = 0;

  if (hours <= 40) {
    return ""; // no highlight
  } else if (hours <= 55) {
    baseColor = "120, 60%, "; // green
    min = 41; max = 55;
  } else if (hours <= 70) {
    baseColor = "50, 70%, "; // yellow
    min = 56; max = 70;
  } else if (hours <= 85) {
    baseColor = "30, 70%, "; // orange
    min = 71; max = 85;
  } else {
    baseColor = "0, 70%, "; // red
    min = 86; max = 100;
  }

  // Normalize intensity between 0 → 1
  const intensity = Math.min(1, Math.max(0, (hours - min) / (max - min)));

  // Adjust opacity: subtle in light mode, slightly stronger in dark mode
  const alpha = isDarkMode ? 0.15 + intensity * 0.35 : 0.1 + intensity * 0.25;

  return `hsla(${baseColor}${isDarkMode ? "40%" : "60%"}, ${alpha})`;
}

/**
 * Get color scheme for overtime hours based on strict thresholds
 * @param hours - Number of overtime hours worked
 * @returns Color scheme object with background, text, and border colors
 */
export function getOvertimeColorScheme(hours: number): OvertimeColorScheme {
  if (hours <= 40) {
    // Normal (no overtime concern)
    return {
      backgroundColor: 'bg-gray-50 dark:bg-gray-950/30',
      textColor: 'text-gray-800 dark:text-gray-200',
      borderColor: 'border-gray-200 dark:border-gray-800',
      badgeVariant: 'outline'
    };
  } else if (hours <= 55) {
    // Green bracket (41-55 hours)
    return {
      backgroundColor: 'bg-green-50 dark:bg-green-950/30',
      textColor: 'text-green-800 dark:text-green-200',
      borderColor: 'border-green-200 dark:border-green-800',
      badgeVariant: 'default'
    };
  } else if (hours <= 70) {
    // Yellow bracket (56-70 hours)
    return {
      backgroundColor: 'bg-yellow-50 dark:bg-yellow-950/30',
      textColor: 'text-yellow-800 dark:text-yellow-200',
      borderColor: 'border-yellow-200 dark:border-yellow-800',
      badgeVariant: 'outline'
    };
  } else if (hours <= 85) {
    // Orange bracket (71-85 hours)
    return {
      backgroundColor: 'bg-orange-50 dark:bg-orange-950/30',
      textColor: 'text-orange-800 dark:text-orange-200',
      borderColor: 'border-orange-200 dark:border-orange-800',
      badgeVariant: 'outline'
    };
  } else {
    // Red bracket (86+ hours)
    return {
      backgroundColor: 'bg-red-50 dark:bg-red-950/30',
      textColor: 'text-red-800 dark:text-red-200',
      borderColor: 'border-red-200 dark:border-red-800',
      badgeVariant: 'destructive'
    };
  }
}

/**
 * Get badge styling based on overtime hours
 * @param hours - Number of overtime hours worked
 * @returns CSS classes string for badge
 */
export function getBadgeClasses(hours: number): string {
  const colorScheme = getOvertimeColorScheme(hours);
  return `px-3 py-1.5 ${colorScheme.backgroundColor} ${colorScheme.textColor} ${colorScheme.borderColor} border font-semibold`;
}
