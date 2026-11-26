import React, { useState, useRef, useEffect } from 'react';
import { api } from '../api/client.ts';
import {
  Mic,
  Square,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Volume2,
  Radio,
} from 'lucide-react';
import { IncidentType } from '../types/emergency.ts';

interface VoiceNoteRecorderProps {
  onTranscriptionComplete: (data: {
    incidentType: IncidentType;
    description: string;
    peopleAffected: number;
    locationHint?: string;
    transcript: string;
  }) => void;
  className?: string;
}

export const VoiceNoteRecorder: React.FC<VoiceNoteRecorderProps> = ({
  onTranscriptionComplete,
  className = '',
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcriptData, setTranscriptData] = useState<{
    transcript: string;
    incidentType: string;
    description: string;
    peopleAffected: number;
    locationHint: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Clean up timer and media stream on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg('');
    setTranscriptData(null);
    setAudioUrl(null);
    audioChunksRef.current = [];

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Audio recording is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Select supported mimeType
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Convert blob to base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          await analyzeAudio(base64Data, mimeType);
        };

        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.start(250); // Collect data every 250ms
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 30) {
            // Auto stop at 30 seconds
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err: any) {
      console.error('Error starting audio recording:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMsg('Microphone permission denied. Please allow microphone access in your browser.');
      } else {
        setErrorMsg(err.message || 'Unable to access microphone.');
      }
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const analyzeAudio = async (base64Audio: string, mimeType: string) => {
    setIsAnalyzing(true);
    setErrorMsg('');

    try {
      const response = await api.transcribeVoiceNote(base64Audio, mimeType);
      if (response && response.data) {
        setTranscriptData(response.data);

        // Map to valid IncidentType enum
        const validTypes: IncidentType[] = [
          'Road accident',
          'Vehicle collision',
          'Medical emergency',
          'Fire',
          'Injury',
          'Other',
        ];
        const matchedType = validTypes.includes(response.data.incidentType as IncidentType)
          ? (response.data.incidentType as IncidentType)
          : 'Road accident';

        // Pre-fill parent form immediately!
        onTranscriptionComplete({
          incidentType: matchedType,
          description: response.data.description || response.data.transcript,
          peopleAffected: Number(response.data.peopleAffected) || 1,
          locationHint: response.data.locationHint || undefined,
          transcript: response.data.transcript,
        });
      }
    } catch (err: any) {
      console.error('Transcription error:', err);
      setErrorMsg('AI audio analysis failed. You can still type details manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`p-4 rounded-xl border border-red-200 bg-gradient-to-r from-red-50/80 via-white to-amber-50/80 shadow-xs ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-red-600 text-white rounded-md shadow-xs">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-red-950 flex items-center gap-1.5">
              <span>Voice Note Emergency Intake</span>
              <span className="px-1.5 py-0.2 bg-red-100 text-red-700 text-[10px] rounded font-mono font-bold">
                Powered by Gemini
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Speak naturally (e.g. “Car crash at intersection, two injured, bleeding”). AI transcribes & fills form.
            </p>
          </div>
        </div>

        {isRecording && (
          <div className="flex items-center gap-1.5 bg-red-100 px-2.5 py-1 rounded-full text-red-700 text-xs font-mono font-bold animate-pulse">
            <Radio className="w-3.5 h-3.5 text-red-600 animate-ping" />
            <span>REC {formatTime(recordingTime)} / 00:30</span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-[11px] text-red-800 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Recording Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {!isRecording && !isAnalyzing && (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all transform active:scale-95"
          >
            <Mic className="w-4 h-4 animate-pulse" />
            <span>{transcriptData ? 'Record New Voice Note' : 'Record Emergency Voice Note'}</span>
          </button>
        )}

        {isRecording && (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-md transition-all animate-bounce"
          >
            <Square className="w-4 h-4 text-red-400 fill-current" />
            <span>Stop & Analyze Recording</span>
          </button>
        )}

        {isAnalyzing && (
          <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-50 border border-purple-200 text-purple-900 text-xs font-bold rounded-lg">
            <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Gemini AI is transcribing audio & extracting clinical parameters...</span>
          </div>
        )}

        {audioUrl && !isRecording && (
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Volume2 className="w-4 h-4 text-slate-400" />
            <audio src={audioUrl} controls className="h-8 max-w-[220px]" />
          </div>
        )}
      </div>

      {/* Extracted Details Pill Grid on Success */}
      {transcriptData && !isAnalyzing && (
        <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-800 font-bold pb-1.5 border-b border-slate-100">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Voice Note Transcribed & Form Pre-Filled!</span>
            </span>
            <span className="text-[11px] text-slate-400 font-normal">Fields updated below</span>
          </div>

          <p className="text-slate-700 italic bg-slate-50 p-2 rounded text-[11px]">
            “{transcriptData.transcript}”
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-1">
            <div className="p-2 bg-red-50/70 border border-red-100 rounded">
              <span className="text-slate-400 block uppercase font-bold text-[9px]">Incident Identified</span>
              <span className="font-bold text-red-700">{transcriptData.incidentType}</span>
            </div>
            <div className="p-2 bg-blue-50/70 border border-blue-100 rounded">
              <span className="text-slate-400 block uppercase font-bold text-[9px]">People Affected</span>
              <span className="font-bold text-blue-700">{transcriptData.peopleAffected} Person(s)</span>
            </div>
            {transcriptData.locationHint && (
              <div className="p-2 bg-amber-50/70 border border-amber-100 rounded sm:col-span-1 col-span-2">
                <span className="text-slate-400 block uppercase font-bold text-[9px]">Location Hint</span>
                <span className="font-bold text-amber-800 truncate block">{transcriptData.locationHint}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
