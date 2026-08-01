"use client";

import { useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { Camera } from "lucide-react";

export function ProctoringFeed() {
  const webcamRef = useRef<Webcam>(null);

  // We will trigger this function on an interval later to feed frames to Gemini
  const captureFrame = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      console.log("Frame captured for AI analysis");
      // TODO: Pipe this base64 string to the Gemini API route
    }
  }, [webcamRef]);

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Camera Wrapper with Dark Mode Aesthetics */}
      <div className="relative rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 shadow-2xl">
        
        {/* Live Recording Indicator */}
        <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-bold text-white tracking-widest uppercase">
            Proctoring Active
          </span>
        </div>
        
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          className="w-full max-w-sm object-cover opacity-90 grayscale-[20%]" // Slight styling for a sleek look
          videoConstraints={{
            width: 640,
            height: 480,
            facingMode: "user",
          }}
        />
      </div>
      
      {/* Status Text */}
      <div className="flex items-center space-x-2 text-neutral-500 text-sm font-medium">
        <Camera className="w-4 h-4" />
        <span>Secure connection established</span>
      </div>
    </div>
  );
}