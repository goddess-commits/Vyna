import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Users, Sparkles, Check } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useLocation } from "wouter";

interface RoleSelectionModalProps {
  isOpen: boolean;
}

export default function RoleSelectionModal({ isOpen }: RoleSelectionModalProps) {
  const [selectedRole, setSelectedRole] = useState<"creator" | "participant" | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const updateRoleMutation = useMutation({
    mutationFn: async (role: "creator" | "participant") => {
      return await apiRequest('PATCH', '/api/auth/update-role', { role });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      toast({
        title: "Welcome to Vyna!",
        description: `You're all set as a ${selectedRole}. Let's get started!`,
      });

      // Redirect based on role
      if (selectedRole === 'creator') {
        setLocation('/creator/dashboard');
      } else {
        setLocation('/');
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save your selection. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRoleSelect = (role: "creator" | "participant") => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole) {
      updateRoleMutation.mutate(selectedRole);
    }
  };

  const roles = [
    {
      id: "creator" as const,
      title: "Creator",
      description: "Launch bounty campaigns and review submissions from participants",
      icon: Sparkles,
      gradient: "from-violet-500 to-purple-600",
      features: [
        "Create bounty campaigns",
        "Review and approve submissions",
        "Access analytics dashboard",
        "Set custom reward criteria",
      ],
    },
    {
      id: "participant" as const,
      title: "Participant",
      description: "Join bounties and create AI-powered ad content to win rewards",
      icon: Users,
      gradient: "from-cyan-500 to-blue-600",
      features: [
        "Browse active bounties",
        "Create AI content in studio",
        "Submit to win rewards",
        "Track your earnings",
      ],
    },
  ];

  return (
    <Dialog open={isOpen}>
      <DialogContent 
        className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0 bg-slate-900/95 backdrop-blur-2xl border-white/10"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <VisuallyHidden>
          <DialogTitle>Select Your Role</DialogTitle>
          <DialogDescription>
            Choose whether you want to be a creator or participant
          </DialogDescription>
        </VisuallyHidden>
        <div className="relative p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3" data-testid="text-role-selection-title">
              Welcome to Vyna!
            </h2>
            <p className="text-lg text-slate-400" data-testid="text-role-selection-description">
              Choose your role to get started
            </p>
          </div>

          {/* Role Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`
                  relative p-6 rounded-2xl text-left transition-all duration-300
                  ${selectedRole === role.id
                    ? 'bg-gradient-to-br ' + role.gradient + ' scale-[1.02] shadow-2xl'
                    : 'bg-slate-800/40 backdrop-blur-xl border-2 border-white/10 hover:border-white/20'
                  }
                `}
                data-testid={`button-role-${role.id}`}
              >
                {/* Selection Indicator */}
                {selectedRole === role.id && (
                  <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                )}

                {/* Icon */}
                <div className={`
                  w-14 h-14 rounded-xl mb-4 flex items-center justify-center
                  ${selectedRole === role.id
                    ? 'bg-white/20'
                    : 'bg-gradient-to-br ' + role.gradient
                  }
                `}>
                  <role.icon className="w-7 h-7 text-white" />
                </div>

                {/* Title & Description */}
                <h3 className="text-2xl font-bold text-white mb-2" data-testid={`text-role-title-${role.id}`}>
                  {role.title}
                </h3>
                <p className={`text-sm mb-4 ${selectedRole === role.id ? 'text-white/90' : 'text-slate-400'}`}>
                  {role.description}
                </p>

                {/* Features */}
                <ul className="space-y-2">
                  {role.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        selectedRole === role.id ? 'text-white' : 'text-emerald-400'
                      }`} />
                      <span className={`text-sm ${
                        selectedRole === role.id ? 'text-white/90' : 'text-slate-300'
                      }`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          {/* Continue Button */}
          <div className="flex justify-center">
            <Button
              onClick={handleContinue}
              disabled={!selectedRole || updateRoleMutation.isPending}
              className={`
                px-8 py-6 text-lg font-semibold rounded-xl transition-all
                ${selectedRole
                  ? 'bg-gradient-to-r from-violet-500 to-purple-600 hover:opacity-90 text-white shadow-lg'
                  : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
                }
              `}
              data-testid="button-continue-role-selection"
            >
              {updateRoleMutation.isPending ? "Saving..." : "Continue"}
            </Button>
          </div>

          {/* Note */}
          <p className="text-center text-sm text-slate-500 mt-6">
            Don't worry, you can switch roles anytime in your settings
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
