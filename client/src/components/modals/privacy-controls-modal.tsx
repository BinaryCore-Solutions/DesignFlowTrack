import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { insertPrivacySettingsSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Download, Trash2 } from "lucide-react";
import type { PrivacySettings } from "@shared/schema";

const privacyFormSchema = insertPrivacySettingsSchema;
type PrivacyFormData = z.infer<typeof privacyFormSchema>;

interface PrivacyControlsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyControlsModal({ isOpen, onClose }: PrivacyControlsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current privacy settings
  const { data: settings } = useQuery<PrivacySettings>({
    queryKey: ["/api/privacy-settings"],
  });

  const form = useForm<PrivacyFormData>({
    resolver: zodResolver(privacyFormSchema),
    defaultValues: {
      projectDataRetention: settings?.projectDataRetention || 2,
      timeDataRetention: settings?.timeDataRetention || 3,
      clientDataRetention: settings?.clientDataRetention || 5,
      dataEncryption: settings?.dataEncryption ?? true,
      autoBackup: settings?.autoBackup ?? true,
      anonymousAnalytics: settings?.anonymousAnalytics ?? false,
    },
    values: settings ? {
      projectDataRetention: settings.projectDataRetention || 2,
      timeDataRetention: settings.timeDataRetention || 3,
      clientDataRetention: settings.clientDataRetention || 5,
      dataEncryption: settings.dataEncryption ?? true,
      autoBackup: settings.autoBackup ?? true,
      anonymousAnalytics: settings.anonymousAnalytics ?? false,
    } : undefined,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: PrivacyFormData) => {
      return await apiRequest("PATCH", "/api/privacy-settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-settings"] });
      toast({
        title: "Success",
        description: "Privacy settings updated successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update privacy settings",
        variant: "destructive",
      });
    },
  });

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/export/data");
      if (!response.ok) throw new Error("Failed to export data");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'designflow-export.json';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Data exported successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to export data",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PrivacyFormData) => {
    updateSettingsMutation.mutate(data);
  };

  const handleExportData = () => {
    exportDataMutation.mutate();
  };

  const handleDeleteAllData = () => {
    if (window.confirm("Are you sure you want to delete all your data? This action cannot be undone.")) {
      toast({
        title: "Data Deletion",
        description: "This feature will be implemented in a future update",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Privacy & Data Controls</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Data Retention Settings */}
            <div className="space-y-4">
              <h4 className="font-medium">Data Retention Settings</h4>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="projectDataRetention"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="space-y-1">
                        <FormLabel>Project Data</FormLabel>
                        <FormDescription>
                          How long to keep completed project information
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Select 
                          onValueChange={(value) => field.onChange(parseInt(value))} 
                          value={field.value?.toString()}
                        >
                          <SelectTrigger className="w-32" data-testid="project-retention-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 year</SelectItem>
                            <SelectItem value="2">2 years</SelectItem>
                            <SelectItem value="5">5 years</SelectItem>
                            <SelectItem value="999">Forever</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="timeDataRetention"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="space-y-1">
                        <FormLabel>Time Tracking Data</FormLabel>
                        <FormDescription>
                          Retention period for detailed time logs
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Select 
                          onValueChange={(value) => field.onChange(parseInt(value))} 
                          value={field.value?.toString()}
                        >
                          <SelectTrigger className="w-32" data-testid="time-retention-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 year</SelectItem>
                            <SelectItem value="3">3 years</SelectItem>
                            <SelectItem value="7">7 years</SelectItem>
                            <SelectItem value="999">Forever</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="clientDataRetention"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="space-y-1">
                        <FormLabel>Client Information</FormLabel>
                        <FormDescription>
                          How long to keep client contact details
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Select 
                          onValueChange={(value) => field.onChange(parseInt(value))} 
                          value={field.value?.toString()}
                        >
                          <SelectTrigger className="w-32" data-testid="client-retention-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2">2 years</SelectItem>
                            <SelectItem value="5">5 years</SelectItem>
                            <SelectItem value="10">10 years</SelectItem>
                            <SelectItem value="999">Forever</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            {/* Privacy Controls */}
            <div className="space-y-4">
              <h4 className="font-medium">Privacy Controls</h4>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="dataEncryption"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="space-y-1">
                        <FormLabel>Data Encryption</FormLabel>
                        <FormDescription>
                          Encrypt sensitive client information
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value ?? true}
                          onCheckedChange={field.onChange}
                          data-testid="encryption-toggle"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="autoBackup"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="space-y-1">
                        <FormLabel>Automatic Data Backup</FormLabel>
                        <FormDescription>
                          Regular encrypted backups of your data
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value ?? true}
                          onCheckedChange={field.onChange}
                          data-testid="backup-toggle"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="anonymousAnalytics"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div className="space-y-1">
                        <FormLabel>Anonymous Usage Analytics</FormLabel>
                        <FormDescription>
                          Help improve the app with anonymous usage data
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value ?? false}
                          onCheckedChange={field.onChange}
                          data-testid="analytics-toggle"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            {/* Data Export & Deletion */}
            <div className="space-y-4">
              <h4 className="font-medium">Data Export & Deletion</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="p-4 h-auto text-left justify-start"
                  onClick={handleExportData}
                  disabled={exportDataMutation.isPending}
                  data-testid="export-data-button"
                >
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Download className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="font-medium">Export All Data</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Download your data in JSON format
                    </p>
                  </div>
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  className="p-4 h-auto text-left justify-start border-destructive text-destructive hover:bg-destructive/10"
                  onClick={handleDeleteAllData}
                  data-testid="delete-data-button"
                >
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Trash2 className="w-4 h-4 mr-2" />
                      <span className="font-medium">Delete All Data</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Permanently remove all your information
                    </p>
                  </div>
                </Button>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 pt-4 border-t border-border">
              <Button 
                type="submit" 
                disabled={updateSettingsMutation.isPending}
                data-testid="save-privacy-settings"
              >
                {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                data-testid="cancel-privacy-settings"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
