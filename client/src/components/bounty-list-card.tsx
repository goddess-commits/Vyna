import { motion } from "framer-motion";
import { Trophy, Calendar, Users, DollarSign } from "lucide-react";
import type { Bounty } from "@shared/schema";

interface BountyListCardProps {
  bounty: Bounty;
  onClick: () => void;
}

export default function BountyListCard({ bounty, onClick }: BountyListCardProps) {
  // Safe calculation of days left with fallback
  const daysLeft = bounty.expiryDate
    ? Math.max(0, Math.ceil(
        (new Date(bounty.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      ))
    : 0;

  // Safe prize pool formatting with fallback
  const prizePoolValue = bounty.prizePool
    ? parseFloat(bounty.prizePool)
    : 0;
  const formattedPrizePool = isNaN(prizePoolValue)
    ? '0'
    : prizePoolValue.toLocaleString();

  return (
    <motion.div
      onClick={onClick}
      className="relative rounded-xl border border-white/10 overflow-hidden cursor-pointer backdrop-blur-2xl bg-slate-900/60 dark:bg-slate-900/60 shadow-lg hover:border-violet-400/50 transition-all duration-300 group"
      whileHover={{ x: 4 }}
      transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
      data-testid={`bounty-list-${bounty.id}`}
    >
      {/* Frosted glass overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent pointer-events-none" />
      
      <div className="relative p-4 flex items-center gap-4">
        {/* Icon */}
        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center border border-white/10">
          <Trophy className="w-6 h-6 text-violet-400" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-foreground truncate group-hover:text-violet-400 transition-colors">
            {bounty.title}
          </h3>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {bounty.brandName}
          </p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 flex-shrink-0">
          {/* Prize Pool */}
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-emerald-400">
              {formattedPrizePool}
            </span>
          </div>

          {/* Participants */}
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-muted-foreground">
              {bounty.currentParticipants || 0}
            </span>
          </div>

          {/* Deadline */}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-orange-400" />
            <span className={`text-xs font-medium ${
              daysLeft <= 3 && daysLeft > 0 ? "text-red-400" : "text-muted-foreground"
            }`}>
              {daysLeft}d
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
