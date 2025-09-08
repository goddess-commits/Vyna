import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Video, VideoOff, Play, Square, RotateCcw, Upload, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface VideoRecorderProps {
  onVideoRecorded: (videoBlob: Blob) => void;
  onVideoUploaded?: (videoUrl: string) => void;
  maxDurationSeconds?: number;
  className?: string;
}

export default function VideoRecorder({ 
  onVideoRecorded, 
  onVideoUploaded,
  maxDurationSeconds = 120, // 2 minutes default
  className = "" 
}: VideoRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }, 
        audio: true 
      });
      
      streamRef.current = stream;
      setHasPermission(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      toast({
        title: "Camera Access Required",
        description: "Please allow camera access to record explanation videos",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setHasPermission(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp8,opus'
    });
    
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
      onVideoRecorded(blob);
      setIsPreviewing(true);
      stopCamera();
    };

    mediaRecorder.start(1000); // Collect data every second
    setIsRecording(true);
    setRecordingTime(0);

    // Start timer
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= maxDurationSeconds) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  }, [maxDurationSeconds, onVideoRecorded, stopCamera]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  }, [isRecording]);

  const retakeVideo = useCallback(() => {
    setRecordedBlob(null);
    setIsPreviewing(false);
    setRecordingTime(0);
    startCamera();
  }, [startCamera]);

  const uploadVideo = useCallback(async () => {
    if (!recordedBlob) return;

    setIsUploading(true);
    try {
      // Get upload URL from backend
      const response = await fetch('/api/objects/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!response.ok) throw new Error('Failed to get upload URL');
      
      const { uploadURL } = await response.json();
      
      // Upload video directly to object storage
      const uploadResponse = await fetch(uploadURL, {
        method: 'PUT',
        body: recordedBlob,
        headers: {
          'Content-Type': 'video/webm'
        }
      });
      
      if (!uploadResponse.ok) throw new Error('Failed to upload video');
      
      // Notify parent component
      if (onVideoUploaded) {
        onVideoUploaded(uploadURL.split('?')[0]); // Remove query params
      }
      
      toast({
        title: "Video Uploaded",
        description: "Your explanation video has been uploaded successfully!",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  }, [recordedBlob, onVideoUploaded, toast]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Video Display */}
      <div className="relative aspect-video bg-muted/20 rounded-lg overflow-hidden border border-border">
        {isPreviewing && recordedBlob ? (
          <video
            ref={videoRef}
            src={URL.createObjectURL(recordedBlob)}
            className="w-full h-full object-cover"
            controls
            autoPlay
            muted
          />
        ) : hasPermission ? (
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                <Video className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-medium text-foreground mb-1">
                Record Explanation Video
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Create a short video explaining your bounty to participants
              </p>
              <Button 
                onClick={startCamera}
                size="sm"
                className="bg-green-500 hover:bg-green-600 text-white"
                data-testid="button-start-camera"
              >
                <Video className="h-4 w-4 mr-2" />
                Start Camera
              </Button>
            </div>
          </div>
        )}

        {/* Recording Overlay */}
        {isRecording && (
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              REC {formatTime(recordingTime)}
            </div>
            <div className="text-xs text-white bg-black/50 px-2 py-1 rounded">
              Max: {formatTime(maxDurationSeconds)}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      {hasPermission && !isPreviewing && (
        <div className="flex items-center justify-center gap-2">
          {!isRecording ? (
            <>
              <Button
                onClick={startRecording}
                size="sm"
                className="bg-red-500 hover:bg-red-600 text-white"
                data-testid="button-start-recording"
              >
                <Play className="h-4 w-4 mr-2" />
                Start Recording
              </Button>
              <Button
                onClick={stopCamera}
                variant="outline"
                size="sm"
                data-testid="button-stop-camera"
              >
                <VideoOff className="h-4 w-4 mr-2" />
                Stop Camera
              </Button>
            </>
          ) : (
            <Button
              onClick={stopRecording}
              size="sm"
              className="bg-red-500 hover:bg-red-600 text-white"
              data-testid="button-stop-recording"
            >
              <Square className="h-4 w-4 mr-2" />
              Stop Recording
            </Button>
          )}
        </div>
      )}

      {/* Preview Controls */}
      {isPreviewing && recordedBlob && (
        <div className="flex items-center justify-center gap-2">
          <Button
            onClick={retakeVideo}
            variant="outline"
            size="sm"
            data-testid="button-retake-video"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Retake
          </Button>
          <Button
            onClick={uploadVideo}
            disabled={isUploading}
            size="sm"
            className="bg-green-500 hover:bg-green-600 text-white"
            data-testid="button-upload-video"
          >
            {isUploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Use This Video
              </>
            )}
          </Button>
        </div>
      )}

      {/* Info */}
      <div className="text-xs text-muted-foreground text-center">
        {!hasPermission && "Click 'Start Camera' to begin recording your explanation video"}
        {hasPermission && !isRecording && "Click 'Start Recording' when you're ready"}
        {isRecording && `Recording... ${formatTime(maxDurationSeconds - recordingTime)} remaining`}
        {isPreviewing && "Review your video and click 'Use This Video' to save, or 'Retake' to record again"}
      </div>
    </div>
  );
}