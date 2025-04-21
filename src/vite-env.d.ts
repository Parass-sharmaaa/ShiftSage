/// <reference types="vite/client" />

// Performance observability API
interface Window {
  performance: Performance;
}

interface Performance {
  mark(name: string): void;
  measure(name: string, startMark: string, endMark: string): void;
  getEntriesByType(type: string): PerformanceEntry[];
}

interface PerformanceEntry {
  name: string;
  entryType: string;
  startTime: number;
  duration: number;
}
