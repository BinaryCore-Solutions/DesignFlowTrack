import { useState } from "react";
import { Play, Pause, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTimer } from "@/hooks/use-timer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TimerWidgetProps {
  projectName?: string;
  onSwitchProject?: () => void;
  onAddManualTime?: () => void;
}

export default function TimerWidget({ 
  projectName = "No Project Selected", 
  onSwitchProject,
  onAddManualTime 
}: TimerWidgetProps) {
  const { 
    timeDisplay, 
    isRunning, 
    startTimer, 
    pauseTimer, 
    resetTimer, 
    currentProjectId 
  } = useTimer();

  const handleToggleTimer = () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer(currentProjectId);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Quick Timer</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-6">
          <div 
            className="text-3xl font-mono font-bold timer-display tabular-nums"
            data-testid="timer-display"
          >
            {timeDisplay}
          </div>
          <p className="text-sm text-muted-foreground mt-2" data-testid="timer-project">
            {projectName}
          </p>
        </div>
        
        <div className="space-y-4">
          <Button
            onClick={handleToggleTimer}
            className="w-full"
            variant={isRunning ? "destructive" : "default"}
            data-testid="toggle-timer"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause Timer
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start Timer
              </>
            )}
          </Button>
          
          <div className="grid grid-cols-3 gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={onAddManualTime}
              data-testid="add-manual-time"
            >
              <Plus className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={onSwitchProject}
              data-testid="switch-project"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={resetTimer}
              data-testid="reset-timer"
            >
              Reset
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
