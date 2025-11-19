import React, { useEffect, useRef, useState } from 'react';
import { VideoAnalysis, Scene } from '../types';
import { 
  Download, 
  Copy, 
  Check, 
  Sparkles,
  Film,
  MessageSquareQuote,
  Music,
  Mic
} from 'lucide-react';

interface AnalysisDisplayProps {
  data: VideoAnalysis;
  videoUrl: string | null;
}

// Helper to construct the formatted string based on user requirement
const constructSceneText = (scene: Scene) => {
  let dialogueVal = scene.dialogue || 'Không có';
  
  // Enforce double quotes if dialogue exists and isn't "Không có"
  if (dialogueVal !== 'Không có') {
    dialogueVal = dialogueVal.trim();
    if (!dialogueVal.startsWith('"')) dialogueVal = `"${dialogueVal}`;
    if (!dialogueVal.endsWith('"')) dialogueVal = `${dialogueVal}"`;
  }

  const voiceVal = scene.voiceDescription || 'Không có';
  const soundVal = scene.sound || 'Không có';

  return `${scene.visualDescription}
Dialogue: ${dialogueVal}
Voice: ${voiceVal}
Sound: ${soundVal}
Không phụ đề và chữ hiển thị trên video`;
};

const SceneCard: React.FC<{ 
  scene: Scene; 
  onCopy: (text: string) => void;
  thumbnailUrl?: string;
}> = ({ scene, onCopy, thumbnailUrl }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    const textToCopy = constructSceneText(scene);
    onCopy(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Truncation logic - Reduced to 120 chars for compactness
  const CHAR_LIMIT = 120;
  const shouldTruncate = scene.visualDescription.length > CHAR_LIMIT;
  const displayDescription = (isExpanded || !shouldTruncate) 
    ? scene.visualDescription 
    : `${scene.visualDescription.slice(0, CHAR_LIMIT)}...`;

  // Format dialogue for display
  let displayDialogue = scene.dialogue !== "Không có" ? scene.dialogue : '"..."';
  if (scene.dialogue !== "Không có" && !displayDialogue.startsWith('"')) {
     displayDialogue = `"${displayDialogue}"`;
  }

  return (
    <div className="bg-card rounded-xl overflow-hidden border border-slate-700/50 hover:border-primary/50 transition-all duration-300 shadow-xl flex flex-col h-full group">
      {/* Thumbnail Section */}
      <div className="relative aspect-video bg-black w-full overflow-hidden group-hover:shadow-lg transition-all">
        {thumbnailUrl ? (
          <img 
            src={thumbnailUrl} 
            alt={`Scene at ${scene.startTime}`} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
            <Film className="w-8 h-8 text-slate-600 animate-pulse" />
          </div>
        )}
        
        {/* Time Label */}
        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-mono text-white border border-white/10 flex items-center gap-1 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
          {scene.startTime}
        </div>

        {/* Scene ID Label */}
        <div className="absolute top-2 right-2 bg-primary/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-sm font-bold text-white border border-white/20 shadow-lg z-10 flex items-center gap-1">
          <span className="text-[10px] uppercase font-medium opacity-80">Cảnh</span>
          <span className="text-base">{scene.id}</span>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <p className="text-xs text-slate-300 truncate"><span className="text-primary font-medium">Camera:</span> {scene.cameraAngle}</p>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-grow space-y-4">
        
        {/* 1. Dialogue / Voice / Sound (Moved to Top) */}
        <div className="space-y-2">
          {/* Dialogue Box */}
          <div className="bg-secondary/10 rounded-lg p-3 border-l-4 border-secondary">
             <div className="flex gap-2 items-start">
                <MessageSquareQuote className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <p className="text-sm text-white font-medium italic leading-relaxed">
                  {displayDialogue}
                </p>
             </div>
          </div>
          
          {/* Voice & Sound Compact Row */}
          <div className="grid grid-cols-1 gap-2">
             {(scene.voiceDescription && scene.voiceDescription !== "Không có") && (
                <div className="bg-indigo-500/10 rounded-md p-2 border border-indigo-500/20 flex items-start gap-2">
                   <Mic className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                   <span className="text-xs text-slate-300">{scene.voiceDescription}</span>
                </div>
             )}
             {(scene.sound && scene.sound !== "Không có") && (
                <div className="bg-slate-700/30 rounded-md p-2 border border-slate-600/30 flex items-start gap-2">
                   <Music className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                   <span className="text-xs text-slate-400 italic">{scene.sound}</span>
                </div>
             )}
          </div>
        </div>

        {/* 2. Visual Description (Storyboard) */}
        <div className="bg-slate-800/40 rounded-lg p-3 border border-white/5 flex-grow">
           <h4 className="text-[13px] text-slate-200 whitespace-pre-wrap font-normal leading-relaxed font-mono opacity-90">
            {displayDescription}
            {shouldTruncate && (
              <span 
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-block ml-2 text-primary font-bold cursor-pointer hover:underline hover:text-primary/80 select-none"
              >
                {isExpanded ? "(Thu gọn)" : "Xem thêm"}
              </span>
            )}
           </h4>
        </div>

        {/* 3. Copy Button (Always Visible) */}
        <button 
          onClick={handleCopy}
          className={`
            w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all duration-200
            ${copied 
              ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
              : 'bg-slate-700/50 text-slate-300 border border-slate-600 hover:bg-primary hover:text-white hover:border-primary'
            }
          `}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Đã sao chép!' : `Sao chép cảnh ${scene.id}`}
        </button>
      </div>
    </div>
  );
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ data, videoUrl }) => {
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
  const [allCopied, setAllCopied] = useState(false);

  useEffect(() => {
    if (!videoUrl || !data.scenes.length) return;
    
    const extractFrames = async () => {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.playsInline = true;
      
      await new Promise((resolve) => {
        video.onloadedmetadata = () => resolve(true);
      });

      const newThumbnails: Record<number, string> = {};
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      for (const scene of data.scenes) {
        video.currentTime = scene.startTimeSeconds;
        await new Promise(r => {
          const onSeek = () => {
            video.removeEventListener('seeked', onSeek);
            r(true);
          };
          video.addEventListener('seeked', onSeek);
        });

        canvas.width = video.videoWidth / 3;
        canvas.height = video.videoHeight / 3;
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', 0.7));
        if (blob) {
           setThumbnails(prev => ({ ...prev, [scene.id]: URL.createObjectURL(blob) }));
        }
      }
    };

    extractFrames();
    return () => {
      Object.values(thumbnails).forEach((url) => URL.revokeObjectURL(url as string));
    };
  }, [videoUrl, data]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleCopyAll = () => {
    const allPrompts = data.scenes.map((s) => constructSceneText(s)).join('\n\n====================================\n\n');
    navigator.clipboard.writeText(allPrompts);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
  };

  const downloadPrompts = () => {
    const content = data.scenes.map((s) => constructSceneText(s)).join('\n\n___________________________________________________\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.title.replace(/\s+/g, '_')}_analysis.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* Top Summary Section */}
      <div className="bg-surface/50 rounded-2xl p-6 border border-white/5 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                {data.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20 font-medium">
                  {data.style}
                </span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  {data.scenes.length} scenes detected
                </span>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button 
                onClick={handleCopyAll}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors font-medium border border-slate-600"
              >
                {allCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {allCopied ? 'Đã sao chép' : 'Sao chép Tất cả'}
              </button>
              <button 
                onClick={downloadPrompts}
                className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm rounded-lg transition-colors font-medium shadow-lg shadow-sky-900/20"
              >
                <Download className="w-4 h-4" />
                Tải file .txt
              </button>
            </div>
          </div>
          
          <div className="p-4 bg-dark/50 rounded-xl border border-white/5">
            <p className="text-slate-300 leading-relaxed text-sm">
              <span className="text-slate-500 uppercase text-xs font-bold mr-2 tracking-wide">Tóm tắt:</span>
              {data.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Scenes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {data.scenes.map((scene) => (
          <SceneCard 
            key={scene.id} 
            scene={scene} 
            thumbnailUrl={thumbnails[scene.id]}
            onCopy={copyToClipboard} 
          />
        ))}
      </div>

    </div>
  );
};

export default AnalysisDisplay;