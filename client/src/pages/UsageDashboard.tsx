import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Clock, Image, Video, Zap, Database, Users, Monitor, Sparkles, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type DashboardData = {
  workspace: {
    id: string;
    name: string;
  };
  subscription: {
    tier: "free" | "creator" | "pro" | "agency";
    status: string;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
  };
  credits: {
    balance: number;
    monthlyAllocation: number | null;
    usedThisMonth: number;
    isUnlimited: boolean;
  };
  tierLimits: {
    credits: number | null;
    resolution: string;
    projects: number | null;
    storage: number;
    seats: number | null;
    features: {
      premiumTemplates: boolean;
      apiAccess: boolean;
      whiteLabel: boolean;
      customIntegrations: boolean;
    };
  };
  recentGenerations: Array<{
    id: string;
    type: "image" | "video";
    prompt: string;
    status: string;
    creditCost: number;
    createdAt: string;
  }>;
  projectCounts: {
    total: number;
    active: number;
  };
  upgradePrompts: {
    lowCredits: boolean;
    projectLimit: boolean;
    suggestedTier: "creator" | "pro" | "agency";
  };
};

const tierColors = {
  free: "from-violet-600 to-purple-600",
  creator: "from-cyan-600 to-blue-600",
  pro: "from-pink-600 to-rose-600",
  agency: "from-amber-600 to-orange-600",
};

const tierLabels = {
  free: "Free",
  creator: "Creator",
  pro: "Pro",
  agency: "Agency",
};

const statusColors = {
  pending: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300",
  processing: "bg-blue-500/20 text-blue-700 dark:text-blue-300",
  completed: "bg-green-500/20 text-green-700 dark:text-green-300",
  failed: "bg-red-500/20 text-red-700 dark:text-red-300",
};

export default function UsageDashboard() {
  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ["/api/usage/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900">
        <nav className="relative z-10 border-b border-white/10 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link
                href="/"
                className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
                data-testid="link-home"
              >
                Vyna
              </Link>
              <div className="flex gap-4">
                <Link href="/studio" data-testid="link-studio">
                  <Button variant="ghost" data-testid="button-studio">Studio</Button>
                </Link>
                <Link href="/usage" data-testid="link-usage">
                  <Button variant="ghost" data-testid="button-usage">Usage</Button>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="space-y-6">
            <Skeleton className="h-12 w-64" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900 flex items-center justify-center">
        <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10">
          <CardHeader>
            <CardTitle className="text-red-600 dark:text-red-400">Error Loading Dashboard</CardTitle>
            <CardDescription>Failed to load usage data. Please try again later.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const creditsPercent = data.credits.monthlyAllocation 
    ? (data.credits.balance / data.credits.monthlyAllocation) * 100 
    : 0;
  const usedPercent = data.credits.monthlyAllocation 
    ? (data.credits.usedThisMonth / data.credits.monthlyAllocation) * 100 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900">
      <nav className="relative z-10 border-b border-white/10 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              href="/"
              className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
              data-testid="link-home"
            >
              Vyna
            </Link>
            <div className="flex gap-4">
              <Link href="/studio" data-testid="link-studio">
                <Button variant="ghost" data-testid="button-studio">Studio</Button>
              </Link>
              <Link href="/usage" data-testid="link-usage">
                <Button variant="default" data-testid="button-usage">Usage</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white" data-testid="text-title">
                Usage Dashboard
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2" data-testid="text-workspace">
                {data.workspace.name}
              </p>
            </div>
            <Badge
              className={`bg-gradient-to-r ${tierColors[data.subscription.tier]} text-white text-lg px-6 py-2`}
              data-testid="badge-tier"
            >
              {tierLabels[data.subscription.tier]}
            </Badge>
          </div>

          {(data.upgradePrompts.lowCredits || data.upgradePrompts.projectLimit) && (
            <Card className="bg-gradient-to-r from-violet-500/10 to-cyan-500/10 border-violet-500/20 dark:border-violet-500/30" data-testid="card-upgrade-prompt">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
                  <TrendingUp className="w-5 h-5" />
                  Upgrade Recommended
                </CardTitle>
                <CardDescription className="text-slate-700 dark:text-slate-300">
                  {data.upgradePrompts.lowCredits && (
                    <p data-testid="text-low-credits">
                      Running low on credits! Upgrade to {tierLabels[data.upgradePrompts.suggestedTier]} for more credits per month.
                    </p>
                  )}
                  {data.upgradePrompts.projectLimit && (
                    <p data-testid="text-project-limit">
                      You've used {data.projectCounts.total} of {data.tierLimits.projects} projects. Upgrade for unlimited projects!
                    </p>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white" data-testid="button-upgrade">
                  Upgrade Now <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10" data-testid="card-credits">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-violet-600" />
                  Credit Balance
                </CardTitle>
                <CardDescription>
                  Resets {data.subscription.currentPeriodEnd ? formatDistanceToNow(new Date(data.subscription.currentPeriodEnd), { addSuffix: true }) : "monthly"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.credits.isUnlimited ? (
                  <>
                    <div className="flex items-center gap-3">
                      <Badge className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-2xl px-6 py-3" data-testid="badge-unlimited">
                        ∞ Unlimited Credits
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-credits-used">
                      {data.credits.usedThisMonth} credits used this month
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-4xl font-bold text-slate-900 dark:text-white" data-testid="text-credits-balance">
                      {data.credits.balance}
                      <span className="text-lg text-slate-600 dark:text-slate-400"> of {data.credits.monthlyAllocation}</span>
                    </div>
                    <Progress value={creditsPercent} className="h-3" data-testid="progress-credits" />
                    <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-credits-used">
                      {data.credits.usedThisMonth} credits used this month ({usedPercent.toFixed(0)}%)
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10" data-testid="card-projects">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-600" />
                  Projects
                </CardTitle>
                <CardDescription>Your generation activity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Total</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="text-projects-total">
                      {data.projectCounts.total}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Completed</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="text-projects-active">
                      {data.projectCounts.active}
                    </p>
                  </div>
                </div>
                {data.tierLimits.projects !== null && (
                  <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-projects-limit">
                    Limit: {data.tierLimits.projects} projects
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10" data-testid="card-tier-limits">
            <CardHeader>
              <CardTitle>Tier Limits & Features</CardTitle>
              <CardDescription>Your current plan capabilities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="flex items-start gap-3">
                  <Monitor className="w-5 h-5 text-violet-600 mt-1" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Max Resolution</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-resolution">{data.tierLimits.resolution}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Database className="w-5 h-5 text-cyan-600 mt-1" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Storage</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-storage">{data.tierLimits.storage}GB</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-pink-600 mt-1" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Team Seats</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-seats">
                      {data.tierLimits.seats === null ? "Unlimited" : data.tierLimits.seats}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-amber-600 mt-1" />
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">Features</p>
                    <div className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                      {data.tierLimits.features.premiumTemplates && <p>✓ Premium Templates</p>}
                      {data.tierLimits.features.apiAccess && <p>✓ API Access</p>}
                      {data.tierLimits.features.whiteLabel && <p>✓ White Label</p>}
                      {!data.tierLimits.features.premiumTemplates && !data.tierLimits.features.apiAccess && (
                        <p>Basic features</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10" data-testid="card-recent">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Generations</CardTitle>
                  <CardDescription>Your latest AI creations</CardDescription>
                </div>
                <Link href="/usage/transactions" data-testid="link-transactions">
                  <Button variant="outline" size="sm" data-testid="button-view-all">
                    View All <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {data.recentGenerations.length === 0 ? (
                <div className="text-center py-12 text-slate-600 dark:text-slate-400" data-testid="text-empty-state">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No generations yet. Start creating in the Studio!</p>
                  <Link href="/studio" data-testid="link-studio-empty">
                    <Button className="mt-4" data-testid="button-go-studio">
                      Go to Studio
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.recentGenerations.map((gen) => (
                    <div
                      key={gen.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/10"
                      data-testid={`generation-${gen.id}`}
                    >
                      <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20">
                        {gen.type === "image" ? (
                          <Image className="w-6 h-6 text-violet-600" data-testid="icon-image" />
                        ) : (
                          <Video className="w-6 h-6 text-cyan-600" data-testid="icon-video" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white truncate" data-testid={`text-prompt-${gen.id}`}>
                          {gen.prompt.length > 60 ? gen.prompt.substring(0, 60) + "..." : gen.prompt}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge className={statusColors[gen.status as keyof typeof statusColors]} data-testid={`badge-status-${gen.id}`}>
                            {gen.status}
                          </Badge>
                          <span className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            {gen.creditCost} credits
                          </span>
                          <span className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(gen.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
