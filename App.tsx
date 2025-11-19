import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import ApiKeyModal from './components/ApiKeyModal';
import { analyzeVideo } from './services/geminiService';
import { VideoAnalysis, AnalysisState } from './types';
import { AlertTriangle, Wand2, Play, FileVideo, Clock, Loader2, ArrowLeft, PlayCircle, X } from 'lucide-react';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [maxDuration, setMaxDuration] = useState<number>(8);
  const [showVideoModal, setShowVideoModal] = useState(false);
  
  // API Key State
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    data: null,
    isExtractingFrames: false,
  });

  // Refactored analysis logic to be reusable
  const performAnalysis = async (file: File, currentMaxDuration: number, currentApiKey: string) => {
    setAnalysisState({ isLoading: true, error: null, data: null, isExtractingFrames: false });

    try {
      // Pass the apiKey to the service
      const result = await analyzeVideo(file, currentMaxDuration, currentApiKey);
      setAnalysisState({
        isLoading: false,
        error: null,
        data: result,
        isExtractingFrames: true,
      });
    } catch (error: any) {
      // If error is related to API Key, show the modal
      if (error.message?.includes("API Key") || error.message?.includes("403")) {
        setShowApiKeyModal(true);
      }
      
      setAnalysisState({
        isLoading: false,
        error: error.message || "Không thể phân tích video. Vui lòng kiểm tra API Key và thử lại.",
        data: null,
        isExtractingFrames: false,
      });
    }
  };

  const handleFileSelected = (file: File) => {
    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setVideoUrl(url);
    
    // AUTO ANALYZE: Trigger immediately upon selection
    performAnalysis(file, maxDuration, apiKey);
  };

  const handleManualRetry = () => {
    if (!selectedFile || !videoUrl) return;
    performAnalysis(selectedFile, maxDuration, apiKey);
  };

  const resetApp = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setAnalysisState({ isLoading: false, error: null, data: null, isExtractingFrames: false });
    setSelectedFile(null);
    setVideoUrl(null);
    setShowVideoModal(false);
  };

  return (
    <div className="min-h-screen bg-dark text-slate-200 font-sans selection:bg-primary/30 selection:text-white">
      <Header onOpenApiKeyModal={() => setShowApiKeyModal(true)} />
      
      <ApiKeyModal 
        isOpen={showApiKeyModal} 
        onClose={() => setShowApiKeyModal(false)} 
        onSave={handleSaveApiKey}
        initialKey={apiKey}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Setup & Configuration Section - Only show if not loading and not done */}
        {!analysisState.isLoading && !analysisState.data && (
          <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="bg-card border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
                
                {/* Max Duration Slider */}
                <div className="mb-8 space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary" />
                        Độ dài tối đa mỗi cảnh (Scene Max Duration)
                    </label>
                    <span className="text-primary font-bold text-lg">Max {maxDuration}s</span>
                  </div>
                  <input 
                    type="range" 
                    min="3" 
                    max="15" 
                    value={maxDuration} 
                    onChange={(e) => setMaxDuration(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary/80 transition-colors"
                  />
                  <div className="flex justify-between text-xs text-slate-500 px-1">
                    <span>3s</span>
                    <span>8s (Chuẩn)</span>
                    <span>15s</span>
                  </div>
                  <p className="text-xs text-slate-500 italic text-center pt-2">
                    *AI sẽ tự động ngắt cảnh khi nội dung thay đổi, nhưng không quá thời gian này.
                  </p>
                </div>

                {/* Drop Zone */}
                <div className="mb-6">
                  <FileUploader 
                    onFileSelected={handleFileSelected} 
                    selectedFileName={selectedFile?.name}
                  />
                </div>

                {/* Manual Start Button (Fallback) */}
                {selectedFile && (
                   <div className="flex flex-col items-center space-y-6 animate-in fade-in">
                      <div className="flex items-center gap-2 text-indigo-300 bg-indigo-500/10 px-4 py-2 rounded-lg border border-indigo-500/20">
                           <FileVideo className="w-5 h-5" />
                           <span className="font-medium truncate max-w-xs">{selectedFile.name}</span>
                      </div>

                      <button
                        onClick={handleManualRetry}
                        className="group relative flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-white font-bold text-lg transition-all duration-300 bg-primary hover:bg-indigo-500 shadow-lg shadow-primary/25"
                      >
                        <Play className="w-5 h-5 fill-current group-hover:scale-110 transition-transform" />
                        Phân tích ngay
                      </button>
                   </div>
                )}

             </div>
          </div>
        )}

        {/* Error State */}
        {analysisState.error && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-400 animate-in fade-in">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold">Lỗi Phân Tích</h3>
              <p className="text-sm opacity-90">{analysisState.error}</p>
              <div className="flex gap-3 mt-2">
                <button 
                  onClick={() => setAnalysisState(prev => ({ ...prev, error: null }))}
                  className="text-xs uppercase tracking-wide font-bold hover:text-red-300 underline"
                >
                  Thử lại
                </button>
                <button 
                  onClick={() => setShowApiKeyModal(true)}
                  className="text-xs uppercase tracking-wide font-bold text-primary hover:text-primary/80 underline"
                >
                  Kiểm tra API Key
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State - Interactive Video Player */}
        {analysisState.isLoading && videoUrl && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pt-6">
            
            {/* Video Player Container */}
            <div className="relative aspect-video rounded-xl overflow-hidden bg-black shadow-2xl border border-slate-700 ring-1 ring-white/10">
               <video 
                 src={videoUrl} 
                 className="w-full h-full bg-black" 
                 controls // Cho phép người dùng điều khiển video, bật tiếng
                 autoPlay 
                 playsInline
               />
            </div>

            {/* Status Bar */}
            <div className="flex items-center justify-center gap-5 p-6 bg-card border border-slate-700/50 rounded-xl shadow-lg relative overflow-hidden">
               {/* Background Pulse */}
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-pulse-slow"></div>
               
               {/* Spinner */}
               <div className="relative w-12 h-12 flex-shrink-0">
                 <div className="absolute inset-0 border-4 border-slate-600/30 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                 <Wand2 className="absolute inset-0 m-auto w-5 h-5 text-primary animate-pulse" />
               </div>
               
               {/* Text */}
               <div className="relative z-10">
                 <h3 className="text-lg font-bold text-white mb-1">Đang phân tích video...</h3>
                 <div className="flex items-center gap-3 text-sm text-slate-400">
                    <span className="flex items-center gap-1.5">
                       <Clock className="w-3.5 h-3.5 text-blue-400" /> Tách cảnh
                    </span>
                    <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                    <span className="flex items-center gap-1.5">
                       <FileVideo className="w-3.5 h-3.5 text-purple-400" /> Mô tả hình ảnh
                    </span>
                    <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                    <span className="flex items-center gap-1.5">
                       <Loader2 className="w-3.5 h-3.5 text-green-400 animate-spin" /> Trích xuất thoại
                    </span>
                 </div>
               </div>
            </div>

          </div>
        )}

        {/* Results View */}
        {analysisState.data && (
          <div className="space-y-6">
            {/* Toolbar Actions */}
            <div className="flex flex-wrap items-center gap-4 sticky top-[4.5rem] z-40 pb-2">
              
              <button 
                onClick={resetApp}
                className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-secondary hover:from-indigo-500 hover:to-purple-500 text-white border border-white/10 rounded-full shadow-xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
                <span className="font-bold text-sm uppercase tracking-wide">Phân tích video khác</span>
              </button>

              <button 
                onClick={() => setShowVideoModal(true)}
                className="group flex items-center gap-2 px-5 py-3 bg-slate-800/80 backdrop-blur-md hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-full shadow-lg hover:shadow-white/5 transition-all duration-300"
              >
                <PlayCircle className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-sm">Xem lại video gốc</span>
              </button>

            </div>
            
            <AnalysisDisplay data={analysisState.data} videoUrl={videoUrl} />
          </div>
        )}

        {/* Video Replay Modal */}
        {showVideoModal && videoUrl && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-5xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
               
               {/* Modal Header */}
               <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent">
                  <h3 className="text-white font-medium text-shadow px-2">Video Gốc</h3>
                  <button 
                    onClick={() => setShowVideoModal(false)}
                    className="p-2 bg-black/50 hover:bg-white/20 rounded-full text-white transition-colors backdrop-blur-md"
                  >
                    <X className="w-6 h-6" />
                  </button>
               </div>

               {/* Player */}
               <div className="aspect-video w-full bg-black flex items-center justify-center">
                 <video 
                   src={videoUrl} 
                   className="w-full h-full max-h-[80vh]" 
                   controls 
                   autoPlay
                 />
               </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;