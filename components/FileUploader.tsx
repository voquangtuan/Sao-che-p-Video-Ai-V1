import React, { useCallback, useState } from 'react';
import { Upload, Film } from 'lucide-react';

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
  selectedFileName?: string | null;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelected, selectedFileName }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const validateAndProcessFile = (file: File) => {
    const maxSize = 200 * 1024 * 1024; // 200MB
    
    if (!file.type.startsWith('video/')) {
      setError("Vui lòng tải lên file video hợp lệ.");
      return;
    }

    if (file.size > maxSize) {
      setError("File quá lớn (Max 200MB).");
      return;
    }

    setError(null);
    onFileSelected(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  }, [onFileSelected]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div
        className={`relative group border-2 border-dashed rounded-xl transition-all duration-300 ease-out h-48 flex items-center justify-center cursor-pointer
          ${dragActive 
            ? 'border-primary bg-primary/10' 
            : 'border-slate-600 bg-slate-800/30 hover:border-slate-500 hover:bg-slate-800/50'
          }
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={handleChange}
          accept="video/mp4,video/webm,video/quicktime"
        />
        
        <div className="flex flex-col items-center justify-center text-center space-y-3 p-6">
            <div className={`p-3 rounded-full transition-colors duration-300 ${dragActive ? 'bg-primary/20 text-primary' : 'bg-slate-700 text-slate-400 group-hover:text-slate-300'}`}>
               <Upload className="w-8 h-8" />
            </div>
            
            <div className="space-y-1">
                <p className="text-lg font-medium text-slate-200">
                  Kéo và thả video của bạn vào đây
                </p>
                <p className="text-sm text-slate-500">
                  hoặc bấm để chọn tệp (Max 200MB)
                </p>
            </div>
        </div>
      </div>
      
      {error && (
        <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
           <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400"></span> {error}
        </p>
      )}
    </div>
  );
};

export default FileUploader;