import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, User, Settings, CreditCard, LogOut, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import vynaLogo from "@assets/Vyna.live Logomark (Colourk) 1_1760739666692.png";

const tierColors = {
  free: "from-violet-500 to-violet-600",
  creator: "from-cyan-500 to-cyan-600",
  pro: "from-pink-500 to-pink-600",
  agency: "from-amber-500 to-amber-600",
};

const tierLabels = {
  free: "Free",
  creator: "Creator",
  pro: "Pro",
  agency: "Agency",
};

export default function Navigation() {
  const [location] = useLocation();
  const { user, subscription, credits, isAuthenticated, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentTier = subscription?.tier || "free";
  const creditsBalance = credits?.balance || 0;

  const isActive = (path: string) => location === path;

  const NavLinks = () => (
    <>
      <Button
        asChild
        variant={isActive("/studio") ? "default" : "ghost"}
        size="sm"
        className="transition-all"
      >
        <Link href="/studio" data-testid="link-studio">
          Studio
        </Link>
      </Button>
      <Button
        asChild
        variant={isActive("/pricing") ? "default" : "ghost"}
        size="sm"
        className="transition-all"
      >
        <Link href="/pricing" data-testid="link-pricing">
          Pricing
        </Link>
      </Button>
      {isAuthenticated && user?.role === 'creator' && (
        <Button
          asChild
          variant={isActive("/creator/dashboard") ? "default" : "ghost"}
          size="sm"
          className="transition-all"
        >
          <Link href="/creator/dashboard" data-testid="link-creator-dashboard">
            Dashboard
          </Link>
        </Button>
      )}
      {isAuthenticated && (
        <Button
          asChild
          variant={isActive("/usage") ? "default" : "ghost"}
          size="sm"
          className="transition-all"
        >
          <Link href="/usage" data-testid="link-usage">
            Usage
          </Link>
        </Button>
      )}
    </>
  );

  return (
    <nav className="sticky top-0 z-50 h-16 backdrop-blur-xl bg-background/50 border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group" data-testid="link-home">
          <div className="relative">
            <div className="absolute inset-0 bg-violet-500/20 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <img src={vynaLogo} alt="Vyna Logo" className="relative w-8 h-8" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">
            Vyna
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-3">
          <NavLinks />
        </div>

        {/* Right Side - Auth Actions */}
        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login" data-testid="button-login">
                  Sign In
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:opacity-90 text-white"
              >
                <Link href="/signup" data-testid="button-signup">
                  Sign Up
                </Link>
              </Button>
            </>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              {/* Tier Badge */}
              <Badge
                className={`bg-gradient-to-r ${tierColors[currentTier]} text-white text-xs px-3 py-1 shadow-lg`}
                data-testid="badge-tier"
              >
                {tierLabels[currentTier]}
              </Badge>

              {/* Credits Display */}
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="gap-2 hover:bg-primary/10"
              >
                <Link href="/usage" data-testid="button-credits">
                  <Zap className="h-4 w-4 text-violet-500" />
                  <span className="text-sm font-medium">{creditsBalance} credits</span>
                </Link>
              </Button>

              {/* User Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="relative h-10 w-10 rounded-full p-0"
                    data-testid="button-user-menu"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center border-2 border-violet-400/50 hover:border-violet-400 transition-all shadow-lg shadow-violet-500/30">
                      <User className="w-5 h-5 text-white" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-2">
                    <p className="text-sm font-medium" data-testid="text-user-name">
                      {user?.name}
                    </p>
                    <p className="text-xs text-muted-foreground" data-testid="text-user-email">
                      {user?.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/usage" className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-item-account">
                      <Settings className="h-4 w-4" />
                      <span>Account Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/usage" className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-item-usage">
                      <Zap className="h-4 w-4" />
                      <span>Usage Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/pricing" className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-item-pricing">
                      <CreditCard className="h-4 w-4" />
                      <span>Pricing</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="cursor-pointer text-red-600 dark:text-red-400"
                    data-testid="menu-item-logout"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col h-full">
                {/* Mobile Menu Header - User Info */}
                {isAuthenticated && (
                  <div className="pb-6 border-b">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium" data-testid="mobile-text-user-name">
                          {user?.name}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid="mobile-text-user-email">
                          {user?.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={`bg-gradient-to-r ${tierColors[currentTier]} text-white text-xs px-3 py-1`}
                        data-testid="mobile-badge-tier"
                      >
                        {tierLabels[currentTier]}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm">
                        <Zap className="h-4 w-4 text-violet-500" />
                        <span data-testid="mobile-text-credits">{creditsBalance} credits</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mobile Menu Links */}
                <div className="flex-1 py-6 space-y-2">
                  <Button
                    asChild
                    variant={isActive("/studio") ? "default" : "ghost"}
                    className="w-full justify-start"
                  >
                    <Link
                      href="/studio"
                      onClick={() => setIsMobileMenuOpen(false)}
                      data-testid="mobile-link-studio"
                    >
                      Studio
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant={isActive("/pricing") ? "default" : "ghost"}
                    className="w-full justify-start"
                  >
                    <Link
                      href="/pricing"
                      onClick={() => setIsMobileMenuOpen(false)}
                      data-testid="mobile-link-pricing"
                    >
                      Pricing
                    </Link>
                  </Button>
                  {isAuthenticated && (
                    <Button
                      asChild
                      variant={isActive("/usage") ? "default" : "ghost"}
                      className="w-full justify-start"
                    >
                      <Link
                        href="/usage"
                        onClick={() => setIsMobileMenuOpen(false)}
                        data-testid="mobile-link-usage"
                      >
                        Usage
                      </Link>
                    </Button>
                  )}
                </div>

                {/* Mobile Menu Footer - Auth Actions */}
                <div className="pt-6 border-t space-y-2">
                  {!isAuthenticated ? (
                    <>
                      <Button
                        asChild
                        variant="outline"
                        className="w-full"
                      >
                        <Link
                          href="/login"
                          onClick={() => setIsMobileMenuOpen(false)}
                          data-testid="mobile-button-login"
                        >
                          Sign In
                        </Link>
                      </Button>
                      <Button
                        asChild
                        className="w-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:opacity-90 text-white"
                      >
                        <Link
                          href="/signup"
                          onClick={() => setIsMobileMenuOpen(false)}
                          data-testid="mobile-button-signup"
                        >
                          Sign Up
                        </Link>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        asChild
                        variant="ghost"
                        className="w-full justify-start gap-2"
                      >
                        <Link
                          href="/usage"
                          onClick={() => setIsMobileMenuOpen(false)}
                          data-testid="mobile-menu-item-account"
                        >
                          <Settings className="h-4 w-4" />
                          Account Settings
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-2 text-red-600 dark:text-red-400"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          logout();
                        }}
                        data-testid="mobile-menu-item-logout"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
