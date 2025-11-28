import React, { useState } from 'react';
import Setup from './components/Setup';
import InterviewSession from './components/InterviewSession';
import { CVData, VoiceName, AppState } from './types';

const App = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [cvData, setCvData] = useState<CVData | null>(null);
  const [voice, setVoice] = useState<VoiceName>('Zephyr');

  const startInterview = (data: CVData, selectedVoice: VoiceName) => {
    setCvData(data);
    setVoice(selectedVoice);
    setAppState(AppState.INTERVIEW);
  };

  const endInterview = () => {
    setAppState(AppState.SETUP); // Or go to FEEDBACK
    // For simplicity, we cycle back to setup. A real app would show a summary here.
  };

  return (
    <div className="h-full w-full bg-slate-50">
      {appState === AppState.SETUP && (
        <div className="h-full overflow-y-auto">
             <Setup onStart={startInterview} />
        </div>
      )}
      
      {appState === AppState.INTERVIEW && cvData && (
        <InterviewSession 
            cvData={cvData} 
            voice={voice} 
            onEnd={endInterview} 
        />
      )}
    </div>
  );
};

export default App;