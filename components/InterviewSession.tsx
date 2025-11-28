import React, { useEffect, useState, useRef } from 'react';
import { useLiveInterface } from '../hooks/useLiveInterface';
import { ChatMessage, CVData, VoiceName } from '../types';

interface InterviewSessionProps {
  cvData: CVData;
  voice: VoiceName;
  onEnd: () => void;
}

const InterviewSession: React.FC<InterviewSessionProps> = ({ cvData, voice, onEnd }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const transcriptRef = useRef<HTMLDivElement>(null);
  
  // Custom hook for live interaction
  const { 
    isConnected, 
    isMicOn, 
    volumeLevel, 
    error, 
    connect, 
    disconnect, 
    toggleMic 
  } = useLiveInterface({
    onTranscriptUpdate: (newMsg) => {
        setMessages(prev => {
            // Check if we need to append to the last message or create a new one
            // The Live API sends fragments. Simple logic: if role is same as last, append?
            // Actually, for transcription, it usually sends chunks. 
            // We will just append new entries for simplicity in this demo, or debounce.
            // Better: use the role. If last msg role == new role, update text.
            const last = prev[prev.length - 1];
            if (last && last.role === newMsg.role) {
                // If timestamp is close, append
                 if (newMsg.timestamp - last.timestamp < 1000) {
                     return [...prev.slice(0, -1), { ...last, text: last.text + " " + newMsg.text, timestamp: newMsg.timestamp }];
                 }
            }
            return [...prev, newMsg];
        });
    }
  });

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [messages]);

  // Initial connection
  useEffect(() => {
    const context = `
      You are an experienced, professional technical recruiter conducting a job interview. 
      You are friendly but rigorous.
      Here is the candidate's CV:
      ${cvData.text}
      
      ${cvData.jobDescription ? `The candidate is applying for this role: ${cvData.jobDescription}` : ''}

      Instructions:
      1. Start by welcoming the candidate briefly.
      2. Ask questions one by one. Wait for the candidate's answer.
      3. Dig deeper into their experience based on the CV.
      4. Keep your responses concise (under 20 words usually) unless explaining a complex concept.
      5. If the candidate struggles, offer a small hint.
      
      Start the interview now.
    `;
    
    connect(context, voice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4 max-w-md">
          {error}
        </div>
        <button 
          onClick={onEnd}
          className="px-6 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900"
        >
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
          <span className="font-semibold text-slate-700">Live Interview</span>
        </div>
        <button 
          onClick={onEnd}
          className="text-sm text-slate-500 hover:text-red-600 font-medium transition-colors"
        >
          End Session
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left: Visualizer & Controls */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
          
          {/* Connecting State */}
          {!isConnected && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 backdrop-blur-sm">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-600 font-medium">Connecting to Interviewer...</p>
              </div>
            </div>
          )}

          {/* Avatar / Visualizer */}
          <div className="relative mb-12">
            {/* Outer rings based on volume */}
            <div 
              className="absolute inset-0 bg-blue-400 rounded-full opacity-20 transition-all duration-75"
              style={{ transform: `scale(${1 + volumeLevel * 3})` }}
            />
             <div 
              className="absolute inset-0 bg-blue-500 rounded-full opacity-20 transition-all duration-100 delay-75"
              style={{ transform: `scale(${1 + volumeLevel * 1.5})` }}
            />
            
            {/* Core Orb */}
            <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full shadow-2xl flex items-center justify-center relative z-0">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-white opacity-90">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={toggleMic}
              className={`p-4 rounded-full transition-all duration-200 ${
                isMicOn 
                  ? 'bg-white text-slate-800 shadow-md hover:bg-slate-50 border border-slate-200' 
                  : 'bg-red-50 text-red-600 border border-red-200'
              }`}
            >
              {isMicOn ? (
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" />
                  <path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.751 6.751 0 0 1-6 3.545v3.485a.75.75 0 0 1-1.5 0v-3.485A6.75 6.75 0 0 1 5.25 12.75v-1.5a.75.75 0 0 1 .75-.75Z" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5a2.5 2.5 0 0 1 5 0v4c0 .41-.09.796-.252 1.144l-5.892-5.892C9.704 7.09 10.09 7.5 10.5 7.5Zm-2.384 4.116l-1.591-1.591A2.502 2.502 0 0 0 10.5 11.5v-2.384Zm11.066 9.616L5.636 4.636a.75.75 0 1 0-1.06 1.06l14.545 14.546a.75.75 0 0 0 1.06-1.06Z" />
                </svg>
              )}
            </button>
            <button
               onClick={onEnd}
               className="p-4 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.805l-1.067 3.558a.5.5 0 0 0 .633.607l4.428-1.328c.584-.176 1.206.14 1.45.698l1.328 3.1c.338.79.485 1.637.408 2.478-.13.88 1.002 1.34 1.614.72l4.986-5.07c.805-.82 1.373-2.324 1.373-3.953V4.06Z" />
                <path d="M19.5 4.5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5h1.5a1.5 1.5 0 0 0 1.5-1.5v-12a1.5 1.5 0 0 0-1.5-1.5h-1.5Z" />
              </svg>
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-400 font-medium">
             {isMicOn ? 'Listening...' : 'Microphone muted'}
          </p>
        </div>

        {/* Right: Transcript (Hidden on mobile maybe, or collapsible? Let's keep it side-by-side on desktop, bottom on mobile if we had complex layout, but for now simple 50/50 split on md) */}
        <div className="hidden md:flex flex-col w-96 bg-white border-l border-slate-200 shadow-xl z-20">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Transcript</h3>
          </div>
          <div 
            ref={transcriptRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide"
          >
            {messages.length === 0 && (
                <div className="text-center text-slate-400 text-sm mt-10">
                    Transcript will appear here...
                </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div 
                  className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-slate-100 text-slate-700 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-slate-300 mt-1">
                  {msg.role === 'user' ? 'You' : 'Interviewer'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewSession;