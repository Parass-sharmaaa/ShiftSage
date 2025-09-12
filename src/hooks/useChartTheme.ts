import { useMemo } from 'react';
import { useTheme } from './use-theme';
import { OvertimeStatus, Theme } from '@/types/enums';
import { 
  ChartThemeMode, 
  ChartThemeColors, 
  getChartTheme, 
  getChartColor, 
  getSemanticColor, 
  getStatusColor,
  generateChartCSSVariables 
} from '@/lib/chartTheme';

/**
 * Hook to access chart theme system
 * Integrates with the app's theme context for automatic theme switching
 */
export function useChartTheme() {
  const { theme } = useTheme();
  
  // Convert app theme to chart theme mode
  const chartThemeMode: ChartThemeMode = useMemo(() => {
    return theme === Theme.DARK ? Theme.DARK : Theme.LIGHT;
  }, [theme]);
  
  // Get current theme colors
  const colors: ChartThemeColors = useMemo(() => {
    return getChartTheme(chartThemeMode);
  }, [chartThemeMode]);
  
  // Generate CSS variables for current theme
  const cssVariables = useMemo(() => {
    return generateChartCSSVariables(chartThemeMode);
  }, [chartThemeMode]);
  
  // Helper functions that respect current theme
  const getColor = (index: number): string => {
    return getChartColor(index, chartThemeMode);
  };
  
  const getSemantic = (type: 'success' | 'warning' | 'error' | 'info'): string => {
    return getSemanticColor(type, chartThemeMode);
  };
  
  const getStatus = (status: OvertimeStatus): string => {
    return getStatusColor(status, chartThemeMode);
  };
  
  // Get multiple colors for multi-series charts
  const getColors = (count: number): string[] => {
    return Array.from({ length: count }, (_, index) => getColor(index));
  };
  
  // Get color configuration for recharts ChartConfig
  const getChartConfig = (keys: string[]): Record<string, { label: string; color: string }> => {
    return keys.reduce((config, key, index) => {
      config[key] = {
        label: key.charAt(0).toUpperCase() + key.slice(1),
        color: `hsl(var(--chart-${index + 1}))`,
      };
      return config;
    }, {} as Record<string, { label: string; color: string }>);
  };
  
  // Get gradient colors array (for components using hardcoded arrays)
  const getGradientColors = (): string[] => {
    return colors.palette;
  };
  
  return {
    // Current theme mode
    mode: chartThemeMode,
    
    // Theme colors object
    colors,
    
    // CSS variables for current theme
    cssVariables,
    
    // Helper functions
    getColor,
    getColors,
    getSemantic,
    getStatus,
    getChartConfig,
    getGradientColors,
    
    // Quick access to common colors
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    approved: colors.approved,
    rejected: colors.rejected,
    pending: colors.pending,
  };
}

export default useChartTheme; 