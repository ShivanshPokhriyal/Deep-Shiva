import React, { useState, useRef } from "react";
import { Loader2, Mic } from "lucide-react";

const VOICE_API_URL = "http://localhost:5000/api/speech-to-text";

export default function VoiceRecorderButton({ onTranscript, disabled }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        await sendAudio(blob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Microphone permission denied.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendAudio = async (blob) => {
    setIsTranscribing(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, "voice.webm");

      const res = await fetch(VOICE_API_URL, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.text && onTranscript) onTranscript(data.text);
    } catch (err) {
      alert("Failed to transcribe audio");
    }
    setIsTranscribing(false);
  };

  const handleClick = () => {
    if (disabled || isTranscribing) return;
    isRecording ? stopRecording() : startRecording();
  };

  return (
  <button
    onClick={handleClick}
    disabled={disabled || isTranscribing}
    className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all
      ${isRecording ? "bg-red-500 animate-pulse scale-110" : "bg-green-500 hover:bg-green-600"}
      ${disabled || isTranscribing ? "opacity-50 cursor-not-allowed" : ""}
    `}
    style={{ boxShadow: isRecording ? "0 0 12px rgba(255, 0, 0, 0.8)" : "0 0 10px rgba(0, 200, 0, 0.6)" }}
  >
    {isTranscribing ? (
      <Loader2 className="animate-spin text-white" size={22} />
    ) : isRecording ? (
      <span className="text-white text-xl">■</span>  // stop icon
    ) : (
      <span className="text-white text-xl">🎤</span>
    )}
  </button> 
);}
