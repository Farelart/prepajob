import React, { useState } from 'react';
import { CVData, VoiceName } from '../types';

interface SetupProps {
  onStart: (data: CVData, voice: VoiceName) => void;
}

const Setup: React.FC<SetupProps> = ({ onStart }) => {
  const [cvText, setCvText] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Zephyr');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simple text file reading
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        setCvText(text);
      }
    };
    reader.readAsText(file);
  };

  const handleStart = () => {
    if (!cvText.trim()) return;
    setIsLoading(true);
    // Simulate a brief loading for UX
    setTimeout(() => {
      onStart({ text: cvText, jobDescription: jobDesc }, selectedVoice);
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 md:p-12 animate-fade-in">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-slate-800 mb-2">Prepajob</h1>
        <p className="text-slate-500 text-lg">Your AI-powered interview coach.</p>
      </div>

      <div className="space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Paste your CV / Resume
          </label>
          <textarea
            className="w-full h-40 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none text-sm text-slate-600"
            placeholder="Paste text here..."
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-slate-400">Or upload a text file</span>
            <input
              type="file"
              accept=".txt,.md"
              onChange={handleFileUpload}
              className="text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Job Description (Optional)
          </label>
          <textarea
            className="w-full h-24 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none text-sm text-slate-600"
            placeholder="Paste the job description you are applying for..."
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
          />
        </div>

        <div>
           <label className="block text-sm font-semibold text-slate-700 mb-2">
            Interviewer Voice
          </label>
          <div className="flex gap-2 flex-wrap">
            {(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'] as VoiceName[]).map(voice => (
              <button
                key={voice}
                onClick={() => setSelectedVoice(voice)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedVoice === voice 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {voice}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleStart}
          disabled={!cvText.trim() || isLoading}
          className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-500/20 transition-all transform active:scale-95 ${
            !cvText.trim() || isLoading
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-xl'
          }`}
        >
          {isLoading ? 'Preparing Studio...' : 'Start Interview'}
        </button>
      </div>
    </div>
  );
};

export default Setup;