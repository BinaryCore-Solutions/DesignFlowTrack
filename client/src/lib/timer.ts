/**
 * Timer utility functions for time tracking and formatting
 */

export interface TimerState {
  seconds: number;
  isRunning: boolean;
  startTime: Date | null;
  projectId: string | null;
}

/**
 * Format seconds into HH:MM:SS display format
 */
export function formatTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format duration in minutes to readable format
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
}

/**
 * Format duration in minutes to decimal hours
 */
export function formatDecimalHours(minutes: number): string {
  const hours = minutes / 60;
  return hours.toFixed(1);
}

/**
 * Convert decimal hours to minutes
 */
export function decimalHoursToMinutes(decimalHours: number): number {
  return Math.round(decimalHours * 60);
}

/**
 * Convert minutes to decimal hours
 */
export function minutesToDecimalHours(minutes: number): number {
  return minutes / 60;
}

/**
 * Calculate elapsed time between two dates
 */
export function calculateElapsedTime(startTime: Date, endTime?: Date): number {
  const end = endTime || new Date();
  return Math.floor((end.getTime() - startTime.getTime()) / 1000);
}

/**
 * Calculate billable amount based on hours and rate
 */
export function calculateBillableAmount(hours: number, hourlyRate: number): number {
  return parseFloat((hours * hourlyRate).toFixed(2));
}

/**
 * Round minutes to nearest quarter hour (15 minute intervals)
 */
export function roundToQuarterHour(minutes: number): number {
  return Math.round(minutes / 15) * 15;
}

/**
 * Get time summary for a collection of time entries
 */
export function getTimeSummary(timeEntries: Array<{ duration: number | null; startTime: string; endTime?: string | null; isRunning?: boolean }>): {
  totalMinutes: number;
  totalHours: number;
  averageSessionMinutes: number;
  completedSessions: number;
  runningsessions: number;
} {
  let totalMinutes = 0;
  let completedSessions = 0;
  let runningSessions = 0;
  
  timeEntries.forEach(entry => {
    if (entry.isRunning) {
      runningSessions++;
      // Calculate current elapsed time for running entries
      const elapsed = calculateElapsedTime(new Date(entry.startTime));
      totalMinutes += Math.floor(elapsed / 60);
    } else if (entry.duration) {
      totalMinutes += entry.duration;
      completedSessions++;
    }
  });
  
  const totalHours = minutesToDecimalHours(totalMinutes);
  const averageSessionMinutes = completedSessions > 0 ? totalMinutes / completedSessions : 0;
  
  return {
    totalMinutes,
    totalHours,
    averageSessionMinutes,
    completedSessions,
    runningsessions: runningSessions,
  };
}

/**
 * Parse time input string (e.g., "2h 30m", "1.5h", "90m") to minutes
 */
export function parseTimeInput(input: string): number {
  const trimmed = input.trim().toLowerCase();
  
  // Handle decimal hours (e.g., "1.5h", "2.25")
  if (trimmed.match(/^\d+\.?\d*h?$/)) {
    const hours = parseFloat(trimmed.replace('h', ''));
    return decimalHoursToMinutes(hours);
  }
  
  // Handle minutes only (e.g., "90m", "90")
  if (trimmed.match(/^\d+m?$/)) {
    return parseInt(trimmed.replace('m', ''));
  }
  
  // Handle hours and minutes (e.g., "2h 30m", "1h30m")
  const hoursMatch = trimmed.match(/(\d+)h/);
  const minutesMatch = trimmed.match(/(\d+)m/);
  
  const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;
  
  return hours * 60 + minutes;
}

/**
 * Format time range for display (e.g., "9:00 AM - 11:30 AM")
 */
export function formatTimeRange(startTime: Date, endTime?: Date | null): string {
  const start = startTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  
  if (!endTime) {
    return `${start} - Present`;
  }
  
  const end = endTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  
  return `${start} - ${end}`;
}

/**
 * Get productivity metrics for time tracking data
 */
export function getProductivityMetrics(timeEntries: Array<{ 
  duration: number | null; 
  startTime: string; 
  endTime?: string | null;
  projectId: string;
}>): {
  totalHours: number;
  averageSessionHours: number;
  projectDistribution: Record<string, number>;
  dailyHours: Record<string, number>;
} {
  const summary = getTimeSummary(timeEntries);
  const projectDistribution: Record<string, number> = {};
  const dailyHours: Record<string, number> = {};
  
  timeEntries.forEach(entry => {
    // Project distribution
    const projectMinutes = entry.duration || 0;
    projectDistribution[entry.projectId] = (projectDistribution[entry.projectId] || 0) + projectMinutes;
    
    // Daily distribution
    const date = new Date(entry.startTime).toISOString().split('T')[0];
    dailyHours[date] = (dailyHours[date] || 0) + minutesToDecimalHours(projectMinutes);
  });
  
  // Convert project minutes to hours
  Object.keys(projectDistribution).forEach(projectId => {
    projectDistribution[projectId] = minutesToDecimalHours(projectDistribution[projectId]);
  });
  
  return {
    totalHours: summary.totalHours,
    averageSessionHours: minutesToDecimalHours(summary.averageSessionMinutes),
    projectDistribution,
    dailyHours,
  };
}

/**
 * Timer class for managing timer state
 */
export class Timer {
  private startTime: Date | null = null;
  private elapsedSeconds = 0;
  private interval: NodeJS.Timeout | null = null;
  private callbacks: Array<(seconds: number) => void> = [];

  start(): void {
    if (this.interval) return; // Already running
    
    this.startTime = new Date();
    this.interval = setInterval(() => {
      if (this.startTime) {
        this.elapsedSeconds = calculateElapsedTime(this.startTime);
        this.callbacks.forEach(callback => callback(this.elapsedSeconds));
      }
    }, 1000);
  }

  stop(): number {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    
    const finalSeconds = this.elapsedSeconds;
    this.reset();
    return finalSeconds;
  }

  pause(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  resume(): void {
    if (!this.interval && this.startTime) {
      // Adjust start time to account for elapsed time
      this.startTime = new Date(Date.now() - this.elapsedSeconds * 1000);
      this.start();
    }
  }

  reset(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.startTime = null;
    this.elapsedSeconds = 0;
  }

  getElapsedSeconds(): number {
    return this.elapsedSeconds;
  }

  getFormattedTime(): string {
    return formatTime(this.elapsedSeconds);
  }

  isRunning(): boolean {
    return this.interval !== null;
  }

  onTick(callback: (seconds: number) => void): void {
    this.callbacks.push(callback);
  }

  removeCallback(callback: (seconds: number) => void): void {
    this.callbacks = this.callbacks.filter(cb => cb !== callback);
  }
}
