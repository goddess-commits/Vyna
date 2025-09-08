import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  Move, 
  RotateCcw,
  Eye,
  EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useVideoAnalytics } from "@/hooks/use-video-analytics";

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
};

const getVimeoVideoId = (url: string): string => {
  const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i;
  const match = url.match(regExp);
  return match ? match[1] : '';
};

interface DualVideoPlayerProps {
  contentVideoUrl?: string;
  explanationVideoUrl?: string;
  className?: string;
  autoPlay?: boolean;
  showPictureInPicture?: boolean;
  bountyId?: string; // For analytics tracking
}

type PiPPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
type PiPSize = 'small' | 'medium' | 'large';

export default function DualVideoPlayer({
  contentVideoUrl,
  explanationVideoUrl,
  className = "",
  autoPlay = false,
  showPictureInPicture = true,
  bountyId
}: DualVideoPlayerProps) {
  // Main video states
  const [isMainPlaying, setIsMainPlaying] = useState(autoPlay);
  const [mainVolume, setMainVolume] = useState(50);
  const [isMainMuted, setIsMainMuted] = useState(false);
  
  // Picture-in-Picture states
  const [isPiPPlaying, setIsPiPPlaying] = useState(autoPlay);
  const [pipVolume, setPipVolume] = useState(30);
  const [isPiPMuted, setIsPiPMuted] = useState(true); // Start muted to avoid audio conflict
  const [pipPosition, setPipPosition] = useState<PiPPosition>('bottom-right');
  const [pipSize, setPipSize] = useState<PiPSize>('medium');
  const [isPiPVisible, setIsPiPVisible] = useState(!!explanationVideoUrl);
  const [isPiPExpanded, setIsPiPExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Video refs
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const pipVideoRef = useRef<HTMLVideoElement>(null);
  
  // Analytics tracking
  const contentAnalytics = useVideoAnalytics();
  const explanationAnalytics = useVideoAnalytics();
  
  // Responsive design: Check for mobile and orientation
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    window.addEventListener('orientationchange', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      window.removeEventListener('orientationchange', checkMobile);
    };
  }, []);
  
  // Auto-adjust PiP size for mobile
  useEffect(() => {
    if (isMobile) {
      setPipSize('small'); // Smaller PiP on mobile
      setPipPosition('top-right'); // Better position for mobile
    } else {
      setPipSize('medium');
    }
  }, [isMobile]);

  // Initialize analytics tracking when videos are loaded
  useEffect(() => {
    if (bountyId && contentVideoUrl) {
      contentAnalytics.startTracking(bountyId, 'content');
    }
    
    if (bountyId && explanationVideoUrl) {
      explanationAnalytics.startTracking(bountyId, 'explanation');
    }
    
    return () => {
      contentAnalytics.stopTracking();
      explanationAnalytics.stopTracking();
    };
  }, [bountyId, contentVideoUrl, explanationVideoUrl]);

  // Track video time updates
  useEffect(() => {
    const mainVideo = mainVideoRef.current;
    if (!mainVideo || !bountyId) return;
    
    const handleTimeUpdate = () => {
      contentAnalytics.trackWatchTime(mainVideo.currentTime);
    };
    
    mainVideo.addEventListener('timeupdate', handleTimeUpdate);
    
    return () => {
      mainVideo.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [bountyId]);

  useEffect(() => {
    const pipVideo = pipVideoRef.current;
    if (!pipVideo || !bountyId) return;
    
    const handleTimeUpdate = () => {
      explanationAnalytics.trackWatchTime(pipVideo.currentTime);
    };
    
    pipVideo.addEventListener('timeupdate', handleTimeUpdate);
    
    return () => {
      pipVideo.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [bountyId]);
  
  // Sync play/pause between videos
  const handleMainPlayPause = () => {
    const newPlayState = !isMainPlaying;
    setIsMainPlaying(newPlayState);
    setIsPiPPlaying(newPlayState);
    
    if (mainVideoRef.current) {
      if (newPlayState) {
        mainVideoRef.current.play();
      } else {
        mainVideoRef.current.pause();
      }
    }
    
    if (pipVideoRef.current) {
      if (newPlayState) {
        pipVideoRef.current.play();
      } else {
        pipVideoRef.current.pause();
      }
    }
  };

  // Handle volume changes with analytics
  const handleMainVolumeChange = (value: number[]) => {
    setMainVolume(value[0]);
    if (mainVideoRef.current) {
      mainVideoRef.current.volume = value[0] / 100;
    }
    contentAnalytics.trackVolumeChange();
  };

  const handlePiPVolumeChange = (value: number[]) => {
    setPipVolume(value[0]);
    if (pipVideoRef.current) {
      pipVideoRef.current.volume = value[0] / 100;
    }
    explanationAnalytics.trackVolumeChange();
  };

  // Toggle mute with analytics
  const toggleMainMute = () => {
    setIsMainMuted(!isMainMuted);
    if (mainVideoRef.current) {
      mainVideoRef.current.muted = !isMainMuted;
    }
    contentAnalytics.trackVolumeChange();
  };

  const togglePiPMute = () => {
    setIsPiPMuted(!isPiPMuted);
    if (pipVideoRef.current) {
      pipVideoRef.current.muted = !isPiPMuted;
    }
    explanationAnalytics.trackVolumeChange();
  };

  // Position calculations for PiP with responsive sizing
  const getPiPPositionClasses = () => {
    const baseClasses = "absolute z-30 transition-all duration-300";
    
    // Responsive size classes
    const sizeClasses = {
      small: isMobile ? "w-20 h-12" : "w-24 h-16",
      medium: isMobile ? "w-28 h-16" : "w-32 h-20", 
      large: isMobile ? "w-32 h-20" : "w-40 h-24"
    };
    
    // Responsive positioning with safe areas
    const positionClasses = {
      'top-left': isMobile ? "top-2 left-2" : "top-4 left-4",
      'top-right': isMobile ? "top-2 right-2" : "top-4 right-4", 
      'bottom-left': isMobile ? "bottom-16 left-2" : "bottom-4 left-4", // Account for mobile nav
      'bottom-right': isMobile ? "bottom-16 right-2" : "bottom-4 right-4"
    };
    
    return `${baseClasses} ${sizeClasses[pipSize]} ${positionClasses[pipPosition]}`;
  };

  // Render main content video
  const renderMainVideo = () => {
    if (!contentVideoUrl) return null;

    if (contentVideoUrl.includes('youtube.com/watch') || contentVideoUrl.includes('youtu.be/')) {
      const videoId = getYouTubeVideoId(contentVideoUrl);
      return (
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=${autoPlay ? 1 : 0}&mute=${isMainMuted ? 1 : 0}`}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Main Content Video"
        />
      );
    }
    
    if (contentVideoUrl.includes('vimeo.com/')) {
      const videoId = getVimeoVideoId(contentVideoUrl);
      return (
        <iframe
          src={`https://player.vimeo.com/video/${videoId}?autoplay=${autoPlay ? 1 : 0}&muted=${isMainMuted ? 1 : 0}`}
          className="w-full h-full"
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title="Main Content Video"
        />
      );
    }
    
    // Direct video file
    return (
      <video
        ref={mainVideoRef}
        src={contentVideoUrl}
        className="w-full h-full object-cover"
        controls={false}
        autoPlay={autoPlay}
        muted={isMainMuted}
        loop
        playsInline
      />
    );
  };

  // Convert Google Cloud Storage URLs to our object endpoint
  const getAccessibleVideoUrl = (url: string) => {
    if (url.includes('storage.googleapis.com') && url.includes('.private/uploads/')) {
      // Extract the file ID from the Google Cloud Storage URL
      const matches = url.match(/\.private\/uploads\/([^/]+)$/);
      if (matches) {
        const fileId = matches[1];
        return `/objects/uploads/${fileId}`;
      }
    }
    return url;
  };

  // Render picture-in-picture explanation video
  const renderPiPVideo = () => {
    if (!explanationVideoUrl || !isPiPVisible) return null;

    const accessibleUrl = getAccessibleVideoUrl(explanationVideoUrl);

    return (
      <motion.div
        className={getPiPPositionClasses()}
        drag={showPictureInPicture}
        dragMomentum={false}
        dragElastic={0.1}
        dragConstraints={{
          top: isMobile ? 8 : 16,
          left: isMobile ? 8 : 16,
          right: window.innerWidth - (isMobile ? 
            (pipSize === 'small' ? 80 : pipSize === 'medium' ? 112 : 128) : 
            (pipSize === 'small' ? 96 : pipSize === 'medium' ? 128 : 160)
          ) - (isMobile ? 8 : 16),
          bottom: window.innerHeight - (isMobile ? 
            (pipSize === 'small' ? 48 : pipSize === 'medium' ? 64 : 80) : 
            (pipSize === 'small' ? 64 : pipSize === 'medium' ? 80 : 96)
          ) - (isMobile ? 72 : 16) // Extra bottom margin for mobile nav
        }}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => {
          setIsDragging(false);
          explanationAnalytics.trackPipReposition();
        }}
        whileHover={{ scale: isDragging ? 1 : 1.05 }}
        whileDrag={{ scale: 1.1, rotate: 2 }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.3 }}
      >
        {/* PiP Video Container */}
        <div className="relative w-full h-full bg-black rounded-lg overflow-hidden shadow-2xl border-2 border-primary/20">
          <video
            ref={pipVideoRef}
            src={accessibleUrl}
            className="w-full h-full object-cover"
            controls={false}
            autoPlay={autoPlay}
            muted={isPiPMuted}
            loop
            playsInline
          />
          
          {/* PiP Controls Overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <div className="flex items-center gap-1">
              {/* Play/Pause for PiP */}
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
                onClick={handleMainPlayPause}
              >
                {isPiPPlaying ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
              </Button>
              
              {/* Mute toggle for PiP */}
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
                onClick={togglePiPMute}
              >
                {isPiPMuted ? (
                  <VolumeX className="h-3 w-3" />
                ) : (
                  <Volume2 className="h-3 w-3" />
                )}
              </Button>
            </div>
          </div>
          
          {/* PiP Position indicator */}
          <div className="absolute top-1 left-1 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          
          {/* Drag handle */}
          {showPictureInPicture && (
            <div className="absolute top-1 right-1 text-white/60">
              <Move className="h-3 w-3" />
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Main Video Container */}
      <div className="w-full h-full bg-black rounded-lg overflow-hidden relative">
        {renderMainVideo()}
        
        {/* Main Video Controls Overlay - Mobile Responsive */}
        <div className={`absolute inset-0 bg-black/40 ${isMobile ? 'opacity-0 active:opacity-100' : 'opacity-0 hover:opacity-100'} transition-opacity duration-300 flex items-center justify-center`}>
          <div className="flex items-center gap-4">
            {/* Main Play/Pause */}
            <Button
              size="lg"
              variant="ghost"
              className="h-12 w-12 p-0 text-white hover:bg-white/20 rounded-full"
              onClick={handleMainPlayPause}
            >
              {isMainPlaying ? (
                <Pause className="h-6 w-6" />
              ) : (
                <Play className="h-6 w-6" />
              )}
            </Button>
          </div>
          
          {/* Bottom Controls Bar */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center gap-4">
            {/* Main Volume Control */}
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 text-white hover:bg-white/20"
                onClick={toggleMainMute}
              >
                {isMainMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <Slider
                value={[mainVolume]}
                onValueChange={handleMainVolumeChange}
                max={100}
                step={1}
                className="w-20"
              />
            </div>
            
            {/* PiP Controls */}
            {explanationVideoUrl && (
              <div className="flex items-center gap-2 ml-auto">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => {
                    setIsPiPVisible(!isPiPVisible);
                    explanationAnalytics.trackPipInteraction();
                  }}
                  title={isPiPVisible ? "Hide explanation video" : "Show explanation video"}
                >
                  {isPiPVisible ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </Button>
                
                {/* PiP Size Toggle */}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => {
                    const sizes: PiPSize[] = ['small', 'medium', 'large'];
                    const currentIndex = sizes.indexOf(pipSize);
                    setPipSize(sizes[(currentIndex + 1) % sizes.length]);
                    explanationAnalytics.trackPipResize();
                  }}
                  title="Change PiP size"
                >
                  {pipSize === 'small' ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
                
                {/* PiP Position Cycle */}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                  onClick={() => {
                    const positions: PiPPosition[] = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
                    const currentIndex = positions.indexOf(pipPosition);
                    setPipPosition(positions[(currentIndex + 1) % positions.length]);
                    explanationAnalytics.trackPipReposition();
                  }}
                  title="Change PiP position"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Picture-in-Picture Explanation Video */}
      <AnimatePresence>
        {renderPiPVideo()}
      </AnimatePresence>
    </div>
  );
}