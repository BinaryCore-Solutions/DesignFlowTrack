import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { TimeEntry } from "@shared/schema";

export function useTimer() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  // Fetch running time entry
  const { data: runningEntry } = useQuery<TimeEntry | null>({
    queryKey: ["/api/time-entries/running"],
    refetchInterval: 5000, // Check every 5 seconds
  });

  // Start timer mutation
  const startTimerMutation = useMutation({
    mutationFn: async (projectId: string) => {
      if (!projectId) throw new Error("Project ID is required");
      
      return await apiRequest("POST", "/api/time-entries", {
        projectId,
        startTime: new Date(),
        isRunning: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries/running"] });
    },
  });

  // Stop timer mutation
  const stopTimerMutation = useMutation({
    mutationFn: async (entryId: string) => {
      const endTime = new Date();
      const duration = Math.floor(seconds / 60); // Convert to minutes

      return await apiRequest("PATCH", `/api/time-entries/${entryId}`, {
        endTime,
        duration,
        isRunning: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries/running"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
    },
  });

  // Format time display
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Update timer based on running entry
  useEffect(() => {
    if (runningEntry) {
      const startTime = new Date(runningEntry.startTime);
      const now = new Date();
      const elapsedSeconds = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      
      setSeconds(elapsedSeconds);
      setIsRunning(true);
      setCurrentProjectId(runningEntry.projectId);
    } else {
      setIsRunning(false);
      setCurrentProjectId(null);
    }
  }, [runningEntry]);

  // Timer interval
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const startTimer = (projectId: string | null) => {
    if (!projectId) return;
    startTimerMutation.mutate(projectId);
  };

  const pauseTimer = () => {
    if (runningEntry) {
      stopTimerMutation.mutate(runningEntry.id);
    }
  };

  const resetTimer = () => {
    setSeconds(0);
    if (runningEntry) {
      stopTimerMutation.mutate(runningEntry.id);
    }
  };

  return {
    timeDisplay: formatTime(seconds),
    isRunning,
    currentProjectId,
    startTimer,
    pauseTimer,
    resetTimer,
    seconds,
  };
}
