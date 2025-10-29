import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Submission, Bounty, Participant } from "@shared/schema";
import Navigation from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Trophy, Calendar, DollarSign, CheckCircle, XCircle, Clock, Send, Eye, Image as ImageIcon, Video as VideoIcon } from "lucide-react";
import { format } from "date-fns";

type SubmissionWithDetails = Submission & {
  bounty: Bounty;
  participant: Participant;
  leaderboardScore: number | null;
  leaderboardPosition: number | null;
  imageUrl: string | null;
  videoUrl: string | null;
};

export default function Submissions() {
  const [email, setEmail] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [viewingContent, setViewingContent] = useState<{ type: "image" | "video"; url: string } | null>(null);

  // Fetch submissions when searchEmail is set
  const { data: submissions = [], isLoading } = useQuery<SubmissionWithDetails[]>({
    queryKey: searchEmail ? [`/api/submissions/my?email=${encodeURIComponent(searchEmail)}`] : ["submissions-none"],
    enabled: !!searchEmail,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSearchEmail(email.trim());
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border-yellow-500/30">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950/20 to-slate-950 relative overflow-hidden">
      <Navigation />

      {/* Animated background orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-700" />

      <div className="relative z-10 container mx-auto px-4 py-12 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2" data-testid="text-page-title">
            My Submissions
          </h1>
          <p className="text-slate-400" data-testid="text-page-description">
            Track your bounty submissions and their status
          </p>
        </div>

        {/* Email Search Form */}
        {!searchEmail && (
          <Card className="backdrop-blur-2xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl mb-8">
            <CardHeader>
              <CardTitle className="text-white">Enter Your Email</CardTitle>
              <CardDescription className="text-slate-400">
                View all your submissions across all bounties
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="flex gap-3">
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 backdrop-blur-md bg-white/20 dark:bg-slate-800/20 border-white/20 dark:border-white/10 text-white placeholder:text-slate-400"
                  required
                  data-testid="input-email"
                />
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white"
                  data-testid="button-search"
                >
                  <Send className="w-4 h-4 mr-2" />
                  View Submissions
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" data-testid="loader-submissions" />
          </div>
        )}

        {/* Empty State */}
        {searchEmail && !isLoading && submissions.length === 0 && (
          <Card className="backdrop-blur-2xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl">
            <CardContent className="py-12 text-center">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-slate-500" />
              <h3 className="text-xl font-semibold text-white mb-2" data-testid="text-empty-title">
                No Submissions Yet
              </h3>
              <p className="text-slate-400 mb-4" data-testid="text-empty-description">
                You haven't submitted any content to bounties yet.
              </p>
              <Button
                onClick={() => setSearchEmail("")}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
                data-testid="button-change-email"
              >
                Try Different Email
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Submissions List */}
        {searchEmail && !isLoading && submissions.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-slate-400" data-testid="text-submission-count">
                {submissions.length} submission{submissions.length !== 1 ? "s" : ""} found for <span className="text-white font-medium">{searchEmail}</span>
              </p>
              <Button
                onClick={() => setSearchEmail("")}
                variant="ghost"
                className="text-slate-400 hover:text-white"
                data-testid="button-change-email-list"
              >
                Change Email
              </Button>
            </div>

            {submissions.map((submission) => (
              <Card
                key={submission.id}
                className="backdrop-blur-2xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl overflow-hidden"
                data-testid={`card-submission-${submission.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-white mb-2" data-testid={`text-bounty-title-${submission.id}`}>
                        {submission.bounty.title}
                      </CardTitle>
                      <CardDescription className="text-slate-400 line-clamp-2" data-testid={`text-bounty-description-${submission.id}`}>
                        {submission.bounty.description}
                      </CardDescription>
                    </div>
                    <div data-testid={`status-badge-${submission.id}`}>
                      {getStatusBadge(submission.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-500" />
                      <div>
                        <p className="text-xs text-slate-400">Prize Pool</p>
                        <p className="text-white font-semibold" data-testid={`text-prize-${submission.id}`}>
                          ${submission.bounty.prizePool}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <div>
                        <p className="text-xs text-slate-400">Deadline</p>
                        <p className="text-white font-semibold" data-testid={`text-deadline-${submission.id}`}>
                          {format(new Date(submission.bounty.expiryDate), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-violet-500" />
                      <div>
                        <p className="text-xs text-slate-400">Submitted</p>
                        <p className="text-white font-semibold" data-testid={`text-submitted-${submission.id}`}>
                          {format(new Date(submission.submittedAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-slate-400">
                          Submitted as <span className="text-white font-medium" data-testid={`text-username-${submission.id}`}>{submission.participant.username}</span>
                        </span>
                      </div>
                      {(submission.leaderboardScore !== null || submission.leaderboardPosition !== null) && (
                        <div className="flex items-center gap-2">
                          {submission.leaderboardPosition && (
                            <Badge variant="outline" className="border-yellow-500/50 text-yellow-300 font-bold" data-testid={`badge-position-${submission.id}`}>
                              <Trophy className="w-3 h-3 mr-1" />
                              #{submission.leaderboardPosition}
                            </Badge>
                          )}
                          {submission.leaderboardScore !== null && submission.leaderboardScore !== undefined && (
                            <Badge variant="outline" className="border-yellow-500/50 text-yellow-300" data-testid={`badge-score-${submission.id}`}>
                              {submission.leaderboardScore} points
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {submission.imageProjectId && (
                        <>
                          <Badge variant="outline" className="border-violet-500/50 text-violet-300">
                            <ImageIcon className="w-3 h-3 mr-1" />
                            Image
                          </Badge>
                          {submission.imageUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setViewingContent({ type: "image", url: submission.imageUrl! })}
                              className="text-violet-400 hover:text-violet-300"
                              data-testid={`button-view-image-${submission.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View Image
                            </Button>
                          )}
                        </>
                      )}
                      {submission.videoProjectId && (
                        <>
                          <Badge variant="outline" className="border-cyan-500/50 text-cyan-300">
                            <VideoIcon className="w-3 h-3 mr-1" />
                            Video
                          </Badge>
                          {submission.videoUrl && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setViewingContent({ type: "video", url: submission.videoUrl! })}
                              className="text-cyan-400 hover:text-cyan-300"
                              data-testid={`button-view-video-${submission.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View Video
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Content Viewer Dialog */}
      <Dialog open={!!viewingContent} onOpenChange={() => setViewingContent(null)}>
        <DialogContent className="bg-slate-900 border-slate-700/50 backdrop-blur-2xl max-w-4xl max-h-[90vh] overflow-y-auto text-white">
          <DialogHeader>
            <DialogTitle className="text-white">
              {viewingContent?.type === "image" ? "Submitted Image" : "Submitted Video"}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {viewingContent?.type === "image" ? (
              <img
                src={viewingContent.url}
                alt="Submitted content"
                className="w-full rounded-xl"
                data-testid="img-content-viewer"
              />
            ) : viewingContent?.type === "video" ? (
              <video
                src={viewingContent.url}
                controls
                className="w-full rounded-xl"
                data-testid="video-content-viewer"
              >
                Your browser does not support the video tag.
              </video>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
