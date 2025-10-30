import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";
import { Plus, Eye, Users, TrendingUp, Award, Clock, DollarSign, X, CheckCircle2, Sparkles } from "lucide-react";
import AddCardModal from "@/components/add-card-modal";

interface Bounty {
  id: string;
  title: string;
  description: string;
  prizePool: string;
  expiryDate: string;
  currentParticipants: number;
  maxParticipants: number | null;
  views: number;
  status: string;
  brandName: string;
}

export default function CreatorDashboard() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "expired">("all");
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);

  const { data: bounties = [], isLoading } = useQuery<Bounty[]>({
    queryKey: ['/api/bounties/my-bounties'],
  });

  // Check if this is first visit (only after data loads)
  useEffect(() => {
    if (!isLoading) {
      const hasSeenWelcome = localStorage.getItem('creator-welcome-seen');
      if (!hasSeenWelcome && bounties.length === 0) {
        setShowWelcomeBanner(true);
      }
    }
  }, [bounties.length, isLoading]);

  const dismissWelcome = () => {
    localStorage.setItem('creator-welcome-seen', 'true');
    setShowWelcomeBanner(false);
  };

  const { data: stats } = useQuery<{
    totalBounties: number;
    activeBounties: number;
    totalParticipants: number;
    totalViews: number;
  }>({
    queryKey: ['/api/bounties/my-stats'],
  });

  const filteredBounties = bounties.filter((bounty) => {
    if (filter === "active") return bounty.status === "active";
    if (filter === "expired") return bounty.status === "expired";
    return true;
  });

  const statCards = [
    {
      title: "Total Bounties",
      value: stats?.totalBounties || 0,
      icon: Award,
      gradient: "from-violet-500 to-purple-600",
    },
    {
      title: "Active Campaigns",
      value: stats?.activeBounties || 0,
      icon: TrendingUp,
      gradient: "from-cyan-500 to-blue-600",
    },
    {
      title: "Total Participants",
      value: stats?.totalParticipants || 0,
      icon: Users,
      gradient: "from-pink-500 to-rose-600",
    },
    {
      title: "Total Views",
      value: stats?.totalViews || 0,
      icon: Eye,
      gradient: "from-emerald-500 to-teal-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950/20 to-slate-950">
      <Navigation />

      <div className="pt-24 px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2" data-testid="text-dashboard-title">
                Creator Dashboard
              </h1>
              <p className="text-slate-400" data-testid="text-dashboard-description">
                Manage your bounty campaigns and review submissions
              </p>
            </div>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-violet-500 to-purple-600 hover:opacity-90 text-white"
              data-testid="button-create-bounty"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Bounty
            </Button>
          </div>

          {/* Welcome Banner */}
          {showWelcomeBanner && (
            <Card className="mb-8 p-6 bg-gradient-to-r from-violet-500/10 to-purple-600/10 backdrop-blur-2xl border-violet-500/20">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-violet-400" />
                    <h3 className="text-xl font-bold text-white">Welcome to Your Creator Dashboard!</h3>
                  </div>
                  <p className="text-slate-300 mb-4">
                    Get started by creating your first bounty campaign. Here's what you can do:
                  </p>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-semibold text-white">Create Bounties</div>
                        <div className="text-xs text-slate-400">Launch campaigns to attract creators</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-semibold text-white">Review Submissions</div>
                        <div className="text-xs text-slate-400">Approve the best AI-generated ads</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-semibold text-white">Track Analytics</div>
                        <div className="text-xs text-slate-400">Monitor views and engagement</div>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      dismissWelcome();
                      setShowCreateModal(true);
                    }}
                    className="bg-gradient-to-r from-violet-500 to-purple-600 hover:opacity-90 text-white"
                    data-testid="button-create-first-campaign"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Campaign
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={dismissWelcome}
                  className="text-slate-400 hover:text-white"
                  data-testid="button-dismiss-welcome"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((stat, index) => (
              <Card
                key={index}
                className="p-6 bg-slate-900/40 backdrop-blur-2xl border-white/10"
                data-testid={`stat-card-${index}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.gradient}`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.title}</div>
              </Card>
            ))}
          </div>

          {/* Bounties List */}
          <Card className="bg-slate-900/40 backdrop-blur-2xl border-white/10 p-6">
            <Tabs defaultValue="all" className="space-y-6">
              <div className="flex items-center justify-between">
                <TabsList className="bg-slate-800/50" data-testid="tabs-bounty-filter">
                  <TabsTrigger
                    value="all"
                    onClick={() => setFilter("all")}
                    data-testid="tab-all"
                  >
                    All Bounties
                  </TabsTrigger>
                  <TabsTrigger
                    value="active"
                    onClick={() => setFilter("active")}
                    data-testid="tab-active"
                  >
                    Active
                  </TabsTrigger>
                  <TabsTrigger
                    value="expired"
                    onClick={() => setFilter("expired")}
                    data-testid="tab-expired"
                  >
                    Expired
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value={filter} className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-12 text-slate-400">
                    Loading bounties...
                  </div>
                ) : filteredBounties.length === 0 ? (
                  <div className="text-center py-12">
                    <Award className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                    <h3 className="text-xl font-semibold text-white mb-2">
                      No bounties yet
                    </h3>
                    <p className="text-slate-400 mb-6">
                      Create your first bounty campaign to get started
                    </p>
                    <Button
                      onClick={() => setShowCreateModal(true)}
                      className="bg-gradient-to-r from-violet-500 to-purple-600 hover:opacity-90 text-white"
                      data-testid="button-create-first-bounty"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Bounty
                    </Button>
                  </div>
                ) : (
                  filteredBounties.map((bounty) => (
                    <div
                      key={bounty.id}
                      className="p-6 rounded-xl bg-slate-800/30 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all"
                      data-testid={`bounty-card-${bounty.id}`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-white" data-testid="text-bounty-title">
                              {bounty.title}
                            </h3>
                            <Badge
                              variant={bounty.status === "active" ? "default" : "secondary"}
                              className={bounty.status === "active" ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : ""}
                            >
                              {bounty.status}
                            </Badge>
                          </div>
                          <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                            {bounty.description}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
                            <DollarSign className="w-4 h-4" />
                            Prize Pool
                          </div>
                          <div className="text-lg font-semibold text-white">
                            ${bounty.prizePool}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
                            <Users className="w-4 h-4" />
                            Participants
                          </div>
                          <div className="text-lg font-semibold text-white">
                            {bounty.currentParticipants}
                            {bounty.maxParticipants && `/${bounty.maxParticipants}`}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
                            <Eye className="w-4 h-4" />
                            Views
                          </div>
                          <div className="text-lg font-semibold text-white">
                            {bounty.views}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
                            <Clock className="w-4 h-4" />
                            Expires
                          </div>
                          <div className="text-lg font-semibold text-white">
                            {new Date(bounty.expiryDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Link href={`/creator/bounties/${bounty.id}/submissions`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-white/10 hover:border-white/20"
                            data-testid="button-view-submissions"
                          >
                            View Submissions
                          </Button>
                        </Link>
                        <Link href={`/creator/bounties/${bounty.id}/analytics`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-white/10 hover:border-white/20"
                            data-testid="button-view-analytics"
                          >
                            Analytics
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Create Bounty Modal */}
      {showCreateModal && <AddCardModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
}
