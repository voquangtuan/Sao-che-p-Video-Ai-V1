import React from 'react';
import { Clapperboard, Key } from 'lucide-react';

interface HeaderProps {
  onOpenApiKeyModal?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenApiKeyModal }) => {
  return (
    <header className="bg-dark/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-primary to-secondary rounded-lg shadow-lg shadow-primary/20">
            <Clapperboard className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-wide">
              Trình Phân Tích Cảnh Video <span className="text-primary">✨</span>
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">Phát triển bởi Funedu</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {onOpenApiKeyModal && (
            <button 
              onClick={onOpenApiKeyModal}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-yellow-500 hover:bg-slate-700 hover:text-yellow-400 transition-colors text-sm font-medium"
            >
              <Key className="w-4 h-4" />
              <span>API Key</span>
            </button>
          )}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-surface rounded-full border border-white/10">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs font-medium text-slate-300">Hệ thống sẵn sàng</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;