/**
 * Centralized Chart Theme Configuration
 * Based on user-provided theme examples with exact color extraction
 */

export type ChartThemeMode = 'light' | 'dark';

export interface ChartThemeColors {
  // Primary chart colors (main data series)
  primary: string;
  secondary: string;
  accent: string;
  
  // Extended color palette for multi-series charts
  palette: string[];
  
  // Semantic colors
  success: string;
  warning: string;
  error: string;
  info: string;
  
  // Chart-specific colors
  approved: string;
  rejected: string;
  pending: string;
  
  // Background and text
  background: string;
  foreground: string;
  muted: string;
  border: string;
}

export interface ChartTheme {
  light: ChartThemeColors;
  dark: ChartThemeColors;
}

/**
 * Color extracted from user-provided theme images
 * Dark mode: Vibrant colors optimized for dark backgrounds
 * Light mode: Professional colors optimized for light backgrounds
 */
export const CHART_THEME: ChartTheme = {
  dark: {
    // Primary colors extracted from dark theme image
    primary: '#4a90e2',     // Vibrant blue (matching your image)
    secondary: '#10b981',   // Bright green
    accent: '#f59e0b',      // Bright orange
    
    // Extended palette for multi-series charts (extracted from your dark mode image)
    palette: [
      '#4a90e2',  // Vibrant blue (primary segment)
      '#f59e0b',  // Bright orange (secondary segment)
      '#10b981',  // Bright green (third segment)
      '#e879f9',  // Bright pink/purple (fourth segment)
      '#06b6d4',  // Cyan/teal
      '#8b5cf6',  // Purple
      '#ef4444',  // Red
      '#84cc16',  // Lime
      '#f97316',  // Orange variant
      '#6366f1',  // Indigo
      '#14b8a6',  // Teal
      '#a855f7',  // Violet
      '#fb7185',  // Rose
      '#fbbf24',  // Yellow
      '#22d3ee',  // Cyan light
      '#a78bfa',  // Purple light
      '#34d399',  // Emerald
      '#f472b6',  // Pink
      '#60a5fa',  // Blue light
      '#fde047',  // Yellow bright
    ],
    
    // Semantic colors for dark mode
    success: '#10b981',     // Emerald green
    warning: '#f59e0b',     // Amber
    error: '#ef4444',       // Red
    info: '#3b82f6',        // Blue
    
    // Status-specific colors
    approved: '#10b981',    // Green
    rejected: '#ef4444',    // Red  
    pending: '#f59e0b',     // Orange
    
    // Background and text for dark mode
    background: 'hsl(222.2 84% 4.9%)',
    foreground: 'hsl(210 40% 98%)',
    muted: 'hsl(215 20.2% 65.1%)',
    border: 'hsl(217.2 32.6% 17.5%)',
  },
  
  light: {
    // Primary colors extracted from light theme image
    primary: '#e74c3c',     // Coral/red (primary segment from your image)
    secondary: '#27ae60',   // Green (secondary segment)
    accent: '#f39c12',      // Amber/yellow (third segment)
    
    // Extended palette for light mode (extracted from your light mode image)
    palette: [
      '#e74c3c',  // Coral/red (primary segment)
      '#27ae60',  // Green (secondary segment)
      '#f39c12',  // Amber/yellow (third segment)
      '#2c3e50',  // Dark blue/navy (fourth segment)
      '#9b59b6',  // Purple
      '#e67e22',  // Orange
      '#34495e',  // Dark gray
      '#1abc9c',  // Turquoise
      '#f1c40f',  // Yellow
      '#3498db',  // Light blue
      '#95a5a6',  // Gray
      '#8e44ad',  // Dark purple
      '#c0392b',  // Dark red
      '#16a085',  // Dark turquoise
      '#d35400',  // Dark orange
      '#7f8c8d',  // Blue gray
      '#2980b9',  // Strong blue
      '#8e44ad',  // Wisteria
      '#2c3e50',  // Midnight blue
      '#f39c12',  // Orange variant
    ],
    
    // Semantic colors for light mode
    success: '#059669',     // Darker green
    warning: '#d97706',     // Darker amber
    error: '#dc2626',       // Darker red
    info: '#2563eb',        // Darker blue
    
    // Status-specific colors
    approved: '#059669',    // Dark green
    rejected: '#dc2626',    // Dark red
    pending: '#d97706',     // Dark orange
    
    // Background and text for light mode
    background: 'hsl(0 0% 100%)',
    foreground: 'hsl(222.2 84% 4.9%)',
    muted: 'hsl(215.4 16.3% 46.9%)',
    border: 'hsl(214.3 31.8% 91.4%)',
  },
};

/**
 * Get theme colors for current mode
 */
export function getChartTheme(mode: ChartThemeMode = 'light'): ChartThemeColors {
  return CHART_THEME[mode];
}

/**
 * Get color from palette by index (with cycling)
 */
export function getChartColor(index: number, mode: ChartThemeMode = 'light'): string {
  const theme = getChartTheme(mode);
  return theme.palette[index % theme.palette.length];
}

/**
 * Get semantic color
 */
export function getSemanticColor(type: 'success' | 'warning' | 'error' | 'info', mode: ChartThemeMode = 'light'): string {
  const theme = getChartTheme(mode);
  return theme[type];
}

/**
 * Get status color
 */
export function getStatusColor(status: 'approved' | 'rejected' | 'pending' | 'pending_vp_approval' | 'pending_dh_approval' | 'pending_pm_approval', mode: ChartThemeMode = 'light'): string {
  const theme = getChartTheme(mode);
  return theme[status];
}

/**
 * Convert hex color to HSL format for CSS variables
 */
export function hexToHsl(hex: string): string {
  // Remove # if present
  hex = hex.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/**
 * Time range option interface for chart date filtering
 */
export interface TimeRangeOption {
  value: string;
  label: string;
  days: number;
}

/**
 * Parameters for chart date filtering
 */
export interface ChartDateFilterParams {
  data: Array<Record<string, string | number>>;
  selectedTimeRange: string;
  timeRangeOptions: TimeRangeOption[];
  dateKey: string;
  dataKeys: string[];
  showTimeRangeSelector: boolean;
}

/**
 * Shared date filtering logic for chart components
 * Generates complete date range and merges with existing data
 * Fills missing dates with zero values for all data keys
 */
export function filterChartDataByDateRange({
  data,
  selectedTimeRange,
  timeRangeOptions,
  dateKey,
  dataKeys,
  showTimeRangeSelector
}: ChartDateFilterParams): Array<Record<string, string | number>> {
  if (!data || data.length === 0) {
    return data;
  }

  if (!showTimeRangeSelector) {
    return data;
  }

  const selectedOption = timeRangeOptions.find(opt => opt.value === selectedTimeRange);
  if (!selectedOption) return data;

  const today = new Date();
  const endDate = new Date(today);
  endDate.setHours(23, 59, 59, 999); // End of today
  
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - selectedOption.days + 1); // +1 to include today
  startDate.setHours(0, 0, 0, 0); // Start of day

  // Generate complete date range
  const dateRange: Array<Record<string, string | number>> = [];
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD format
    
    // Find existing data for this date
    const existingDataPoint = data.find(item => {
      const itemDateStr = new Date(item[dateKey]).toISOString().split('T')[0];
      return itemDateStr === dateStr;
    });

    if (existingDataPoint) {
      // Use existing data
      dateRange.push(existingDataPoint);
    } else {
      // Create data point with zeros for all data keys
      const emptyDataPoint: Record<string, string | number> = {
        [dateKey]: dateStr,
      };
      
      // Set all data keys to 0
      dataKeys.forEach(key => {
        emptyDataPoint[key] = 0;
      });
      
      dateRange.push(emptyDataPoint);
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dateRange;
}

/**
 * Generate CSS variables for chart theme
 */
export function generateChartCSSVariables(mode: ChartThemeMode): Record<string, string> {
  const theme = getChartTheme(mode);
  const variables: Record<string, string> = {};
  
  // Generate chart palette variables
  theme.palette.forEach((color, index) => {
    variables[`--chart-${index + 1}`] = hexToHsl(color);
  });
  
  // Generate semantic variables
  variables['--chart-success'] = hexToHsl(theme.success);
  variables['--chart-warning'] = hexToHsl(theme.warning);
  variables['--chart-error'] = hexToHsl(theme.error);
  variables['--chart-info'] = hexToHsl(theme.info);
  
  // Generate status variables
  variables['--chart-approved'] = hexToHsl(theme.approved);
  variables['--chart-rejected'] = hexToHsl(theme.rejected);
  variables['--chart-pending'] = hexToHsl(theme.pending);
  
  return variables;
}

export default CHART_THEME; 