import { Link } from "wouter";
import StudioWidget from "@/components/studio-widget";

export default function Studio() {
  return (
    <div>
      <nav className="relative z-10 border-b border-white/10 dark:border-white/5 bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link 
              href="/" 
              className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity" 
              data-testid="link-home"
            >
              Vyna Studio
            </Link>
          </div>
        </div>
      </nav>
      <StudioWidget embedded={false} />
    </div>
  );
}
