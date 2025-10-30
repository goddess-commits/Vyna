import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Bell, Check, Loader2 } from "lucide-react";
import type { UserNotificationPreferences } from "@shared/schema";

export default function Settings() {
  const { toast } = useToast();
  const [hasChanges, setHasChanges] = useState(false);

  const { data: preferences, isLoading, isError, error } = useQuery<UserNotificationPreferences>({
    queryKey: ['/api/notifications/preferences'],
  });

  const [localPrefs, setLocalPrefs] = useState<Partial<UserNotificationPreferences>>({});

  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<UserNotificationPreferences>) => {
      return await apiRequest('/api/notifications/preferences', 'PATCH', updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/preferences'] });
      toast({
        title: "Settings saved",
        description: "Your notification preferences have been updated.",
      });
      setHasChanges(false);
      setLocalPrefs({});
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentPrefs = { ...preferences, ...localPrefs };

  const handleToggle = (key: keyof UserNotificationPreferences, value: boolean) => {
    setLocalPrefs(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleDaysChange = (days: string) => {
    setLocalPrefs(prev => ({ ...prev, daysBeforeDeadline: parseInt(days) }));
    setHasChanges(true);
  };

  const handleCategoryToggle = (category: string) => {
    const current = currentPrefs.categoryFilters || [];
    const updated = current.includes(category)
      ? current.filter(c => c !== category)
      : [...current, category];
    setLocalPrefs(prev => ({ ...prev, categoryFilters: updated }));
    setHasChanges(true);
  };

  const handleSave = () => {
    updateMutation.mutate(localPrefs);
  };

  const categories = [
    { value: "design", label: "Design & Creative" },
    { value: "development", label: "Development" },
    { value: "content", label: "Content & Writing" },
    { value: "marketing", label: "Marketing" },
    { value: "video", label: "Video Production" },
    { value: "other", label: "Other" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950/20 to-slate-950 pt-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-violet-400" data-testid="loader-settings" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950/20 to-slate-950 pt-24 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-slate-900/40 backdrop-blur-2xl border-red-500/20 p-6">
            <div className="text-center space-y-4">
              <div className="text-red-400 text-lg font-semibold" data-testid="text-error-title">
                Failed to load settings
              </div>
              <p className="text-slate-400" data-testid="text-error-message">
                {error instanceof Error ? error.message : "An error occurred while loading your notification preferences."}
              </p>
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                className="border-white/10 hover:border-white/20"
                data-testid="button-reload"
              >
                Try Again
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950/20 to-slate-950 pt-24 px-4 pb-12">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white" data-testid="text-settings-title">
            Settings
          </h1>
          <p className="text-slate-400" data-testid="text-settings-description">
            Manage your notification preferences and alerts
          </p>
        </div>

        {/* Notification Preferences Card */}
        <Card className="bg-slate-900/40 backdrop-blur-2xl border-white/10 p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="p-2 rounded-lg bg-violet-500/10">
              <Bell className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white" data-testid="text-notification-title">
                Notification Preferences
              </h2>
              <p className="text-sm text-slate-400">
                Control how and when you receive notifications
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-white font-medium" data-testid="label-email-notifications">
                  Email Notifications
                </Label>
                <p className="text-sm text-slate-400">
                  Receive notifications via email
                </p>
              </div>
              <Switch
                checked={currentPrefs.emailNotifications ?? true}
                onCheckedChange={(checked) => handleToggle('emailNotifications', checked)}
                data-testid="switch-email-notifications"
              />
            </div>

            {/* Deadline Reminders */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-white font-medium" data-testid="label-deadline-reminders">
                    Deadline Reminders
                  </Label>
                  <p className="text-sm text-slate-400">
                    Get notified before bounty deadlines
                  </p>
                </div>
                <Switch
                  checked={currentPrefs.deadlineReminders ?? true}
                  onCheckedChange={(checked) => handleToggle('deadlineReminders', checked)}
                  data-testid="switch-deadline-reminders"
                />
              </div>

              {currentPrefs.deadlineReminders && (
                <div className="ml-0 pl-0">
                  <Label className="text-sm text-slate-400 mb-2 block" data-testid="label-days-before">
                    Remind me
                  </Label>
                  <Select
                    value={String(currentPrefs.daysBeforeDeadline ?? 3)}
                    onValueChange={handleDaysChange}
                  >
                    <SelectTrigger className="w-48 bg-slate-800/50 border-white/10 text-white" data-testid="select-days-before">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-white/10">
                      <SelectItem value="1" data-testid="select-item-1-day">1 day before</SelectItem>
                      <SelectItem value="3" data-testid="select-item-3-days">3 days before</SelectItem>
                      <SelectItem value="7" data-testid="select-item-7-days">7 days before</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Submission Updates */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-white font-medium" data-testid="label-submission-updates">
                  Submission Updates
                </Label>
                <p className="text-sm text-slate-400">
                  Get notified about your submission status
                </p>
              </div>
              <Switch
                checked={currentPrefs.submissionUpdates ?? true}
                onCheckedChange={(checked) => handleToggle('submissionUpdates', checked)}
                data-testid="switch-submission-updates"
              />
            </div>

            {/* New Bounty Alerts */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-white font-medium" data-testid="label-new-bounty-alerts">
                  New Bounty Alerts
                </Label>
                <p className="text-sm text-slate-400">
                  Be notified when new bounties are posted
                </p>
              </div>
              <Switch
                checked={currentPrefs.newBountyAlerts ?? true}
                onCheckedChange={(checked) => handleToggle('newBountyAlerts', checked)}
                data-testid="switch-new-bounty-alerts"
              />
            </div>

            {/* Category Filters */}
            {currentPrefs.newBountyAlerts && (
              <div className="space-y-3 pt-2">
                <Label className="text-white font-medium" data-testid="label-category-filters">
                  Category Filters
                </Label>
                <p className="text-sm text-slate-400 -mt-1">
                  Only receive alerts for selected categories
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <div
                      key={category.value}
                      onClick={() => handleCategoryToggle(category.value)}
                      className={`
                        p-3 rounded-lg border cursor-pointer transition-all
                        ${(currentPrefs.categoryFilters || []).includes(category.value)
                          ? 'bg-violet-500/20 border-violet-500/50 text-white'
                          : 'bg-slate-800/30 border-white/10 text-slate-400 hover:border-white/20'
                        }
                      `}
                      data-testid={`category-filter-${category.value}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category.label}</span>
                        {(currentPrefs.categoryFilters || []).includes(category.value) && (
                          <Check className="w-4 h-4 text-violet-400" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {(currentPrefs.categoryFilters || []).length === 0 && (
                  <p className="text-xs text-slate-500">
                    No filters selected - you'll receive alerts for all categories
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Save Button */}
          {hasChanges && (
            <div className="flex justify-end pt-4 border-t border-white/10">
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="bg-violet-600 hover:bg-violet-700 text-white"
                data-testid="button-save-settings"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
