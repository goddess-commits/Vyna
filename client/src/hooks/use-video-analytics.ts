import { useState, useEffect, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';

interface VideoAnalyticsData {
  bountyId: string;
  userId: string;
  videoType: 'content' | 'explanation';
  watchTime: number;
  totalDuration?: number;
  completionRate: number;
  pipInteractions: number;
  pipResizes: number;
  pipRepositions: number;
  volumeChanges: number;
  replays: number;
}

interface VideoAnalyticsHook {
  startTracking: (bountyId: string, videoType: 'content' | 'explanation', duration?: number) => void;
  trackWatchTime: (seconds: number) => void;
  trackPipInteraction: () => void;
  trackPipResize: () => void;
  trackPipReposition: () => void;
  trackVolumeChange: () => void;
  trackReplay: () => void;
  stopTracking: () => void;
  saveAnalytics: () => void;
}

// Generate a unique user ID for anonymous tracking
const getUserId = (): string => {
  let userId = localStorage.getItem('video_analytics_user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem('video_analytics_user_id', userId);
  }
  return userId;
};

export const useVideoAnalytics = (): VideoAnalyticsHook => {
  const [analytics, setAnalytics] = useState<VideoAnalyticsData | null>(null);
  const [watchStartTime, setWatchStartTime] = useState<number | null>(null);
  const [totalWatchTime, setTotalWatchTime] = useState(0);

  // Mutation to save analytics data
  const saveAnalyticsMutation = useMutation({
    mutationFn: async (data: VideoAnalyticsData) => {
      const response = await fetch('/api/video-engagement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Failed to save video analytics');
      }
      
      return response.json();
    },
    onError: (error) => {
      console.error('Analytics tracking error:', error);
    }
  });

  const startTracking = useCallback((bountyId: string, videoType: 'content' | 'explanation', duration?: number) => {
    const userId = getUserId();
    
    setAnalytics(prev => {
      // Only update if bountyId or videoType changed
      if (prev && prev.bountyId === bountyId && prev.videoType === videoType) {
        return prev;
      }
      
      return {
        bountyId,
        userId,
        videoType,
        watchTime: 0,
        totalDuration: duration,
        completionRate: 0,
        pipInteractions: 0,
        pipResizes: 0,
        pipRepositions: 0,
        volumeChanges: 0,
        replays: 0,
      };
    });
    
    setWatchStartTime(Date.now());
    setTotalWatchTime(0);
  }, []);

  const trackWatchTime = useCallback((currentTime: number) => {
    setAnalytics(prev => {
      if (!prev) return null;
      
      const watchTime = Math.floor(currentTime);
      const completionRate = prev.totalDuration ? Math.min(currentTime / prev.totalDuration, 1) : 0;
      const roundedCompletionRate = Math.round(completionRate * 10000) / 10000;
      
      // Only update if values changed significantly
      if (prev.watchTime === watchTime && Math.abs(prev.completionRate - roundedCompletionRate) < 0.0001) {
        return prev;
      }
      
      return {
        ...prev,
        watchTime,
        completionRate: roundedCompletionRate,
      };
    });
  }, []);

  const trackPipInteraction = useCallback(() => {
    setAnalytics(prev => prev ? { ...prev, pipInteractions: prev.pipInteractions + 1 } : null);
  }, []);

  const trackPipResize = useCallback(() => {
    setAnalytics(prev => prev ? { ...prev, pipResizes: prev.pipResizes + 1 } : null);
  }, []);

  const trackPipReposition = useCallback(() => {
    setAnalytics(prev => prev ? { ...prev, pipRepositions: prev.pipRepositions + 1 } : null);
  }, []);

  const trackVolumeChange = useCallback(() => {
    setAnalytics(prev => prev ? { ...prev, volumeChanges: prev.volumeChanges + 1 } : null);
  }, []);

  const trackReplay = useCallback(() => {
    setAnalytics(prev => prev ? { ...prev, replays: prev.replays + 1 } : null);
  }, []);

  const stopTracking = useCallback(() => {
    if (analytics && watchStartTime) {
      const sessionDuration = (Date.now() - watchStartTime) / 1000; // Convert to seconds
      setTotalWatchTime(prev => prev + sessionDuration);
      setWatchStartTime(null);
    }
  }, [analytics, watchStartTime]);

  const saveAnalytics = useCallback(() => {
    if (analytics) {
      // Include total session time in final watch time
      let finalWatchTime = analytics.watchTime;
      if (watchStartTime) {
        const currentSessionTime = (Date.now() - watchStartTime) / 1000;
        finalWatchTime += currentSessionTime;
      }
      
      const finalAnalytics = {
        ...analytics,
        watchTime: Math.floor(finalWatchTime + totalWatchTime),
      };
      
      saveAnalyticsMutation.mutate(finalAnalytics);
    }
  }, [analytics, watchStartTime, totalWatchTime, saveAnalyticsMutation]);

  // Auto-save analytics when component unmounts or user leaves
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (analytics) {
        // Use sendBeacon for more reliable data sending on page unload
        const finalWatchTime = analytics.watchTime + (watchStartTime ? (Date.now() - watchStartTime) / 1000 : 0) + totalWatchTime;
        const finalAnalytics = {
          ...analytics,
          watchTime: Math.floor(finalWatchTime),
        };
        
        navigator.sendBeacon('/api/video-engagement', JSON.stringify(finalAnalytics));
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      saveAnalytics();
    };
  }, [analytics, watchStartTime, totalWatchTime, saveAnalytics]);

  // Auto-save every 30 seconds to prevent data loss
  useEffect(() => {
    if (!analytics) return;
    
    const interval = setInterval(() => {
      saveAnalytics();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [analytics, saveAnalytics]);

  return {
    startTracking,
    trackWatchTime,
    trackPipInteraction,
    trackPipResize,
    trackPipReposition,
    trackVolumeChange,
    trackReplay,
    stopTracking,
    saveAnalytics,
  };
};