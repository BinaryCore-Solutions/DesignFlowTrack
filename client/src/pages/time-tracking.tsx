import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Clock, Play, Pause, Trash2, Edit } from "lucide-react";
import { useTimer } from "@/hooks/use-timer";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Project, TimeEntry } from "@shared/schema";

export default function TimeTracking() {
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualHours, setManualHours] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { timeDisplay, isRunning, startTimer, pauseTimer, currentProjectId } = useTimer();

  // Fetch projects and time entries
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: allTimeEntries = [], isLoading } = useQuery<TimeEntry[]>({
    queryKey: ["/api/time-entries"],
    select: (data) => data.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()),
  });

  // Add manual time entry mutation
  const addManualTimeMutation = useMutation({
    mutationFn: async () => {
      if (!selectedProjectId || !manualHours) {
        throw new Error("Project and hours are required");
      }

      const duration = Math.round(parseFloat(manualHours) * 60); // Convert to minutes
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

      return await apiRequest("POST", "/api/time-entries", {
        projectId: selectedProjectId,
        description: manualDescription || undefined,
        startTime,
        endTime,
        duration,
        isRunning: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Success",
        description: "Time entry added successfully",
      });
      setManualHours("");
      setManualDescription("");
      setShowManualEntry(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add time entry",
        variant: "destructive",
      });
    },
  });

  // Delete time entry mutation
  const deleteTimeMutation = useMutation({
    mutationFn: async (entryId: string) => {
      return await apiRequest("DELETE", `/api/time-entries/${entryId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Success",
        description: "Time entry deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete time entry",
        variant: "destructive",
      });
    },
  });

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "0:00";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}:${mins.toString().padStart(2, '0')}`;
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || "Unknown Project";
  };

  const handleStartTimer = () => {
    if (!selectedProjectId) {
      toast({
        title: "Error",
        description: "Please select a project first",
        variant: "destructive",
      });
      return;
    }
    startTimer(selectedProjectId);
  };

  const handleAddManualTime = () => {
    addManualTimeMutation.mutate();
  };

  const handleDeleteEntry = (entryId: string) => {
    if (window.confirm("Are you sure you want to delete this time entry?")) {
      deleteTimeMutation.mutate(entryId);
    }
  };

  return (
    <>
      <header className="bg-card border-b border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Time Tracking</h2>
            <p className="text-muted-foreground">Track your time across projects</p>
          </div>
          <Button 
            onClick={() => setShowManualEntry(!showManualEntry)}
            variant="outline"
            data-testid="toggle-manual-entry"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Manual Time
          </Button>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Timer Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Timer */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Active Timer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div 
                  className="text-4xl font-mono font-bold tabular-nums"
                  data-testid="timer-display"
                >
                  {timeDisplay}
                </div>
                {currentProjectId && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {getProjectName(currentProjectId)}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <Select 
                  value={selectedProjectId} 
                  onValueChange={setSelectedProjectId}
                  disabled={isRunning}
                >
                  <SelectTrigger data-testid="project-select">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects
                      .filter(p => p.status === 'active')
                      .map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <div className="flex gap-2">
                  {isRunning ? (
                    <Button 
                      onClick={pauseTimer} 
                      variant="destructive" 
                      className="flex-1"
                      data-testid="pause-timer"
                    >
                      <Pause className="w-4 h-4 mr-2" />
                      Pause Timer
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleStartTimer} 
                      className="flex-1"
                      data-testid="start-timer"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Timer
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Manual Time Entry */}
          {showManualEntry && (
            <Card>
              <CardHeader>
                <CardTitle>Add Manual Time</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select 
                  value={selectedProjectId} 
                  onValueChange={setSelectedProjectId}
                >
                  <SelectTrigger data-testid="manual-project-select">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  type="number"
                  step="0.25"
                  placeholder="Hours (e.g., 2.5)"
                  value={manualHours}
                  onChange={(e) => setManualHours(e.target.value)}
                  data-testid="manual-hours-input"
                />

                <Textarea
                  placeholder="Description (optional)"
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  rows={3}
                  data-testid="manual-description-input"
                />

                <div className="flex gap-2">
                  <Button 
                    onClick={handleAddManualTime}
                    disabled={addManualTimeMutation.isPending || !selectedProjectId || !manualHours}
                    data-testid="add-manual-time"
                  >
                    {addManualTimeMutation.isPending ? "Adding..." : "Add Time"}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowManualEntry(false)}
                    data-testid="cancel-manual-time"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Time Entries List */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Time Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted/50 rounded animate-pulse"></div>
                ))}
              </div>
            ) : allTimeEntries.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No time entries yet</h3>
                <p className="text-muted-foreground">
                  Start tracking time or add manual entries to see them here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {allTimeEntries.map((entry) => (
                  <div 
                    key={entry.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    data-testid={`time-entry-${entry.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div>
                          <h4 className="font-medium">{getProjectName(entry.projectId)}</h4>
                          {entry.description && (
                            <p className="text-sm text-muted-foreground">{entry.description}</p>
                          )}
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                            <span>{new Date(entry.startTime).toLocaleDateString()}</span>
                            <span>{new Date(entry.startTime).toLocaleTimeString()}</span>
                            {entry.endTime && (
                              <span>- {new Date(entry.endTime).toLocaleTimeString()}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-medium">
                          {entry.isRunning ? (
                            <Badge variant="secondary">Running</Badge>
                          ) : (
                            formatDuration(entry.duration)
                          )}
                        </div>
                      </div>
                      
                      {!entry.isRunning && (
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDeleteEntry(entry.id)}
                            data-testid={`delete-entry-${entry.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
