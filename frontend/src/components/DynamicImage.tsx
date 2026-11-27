import React, { useState } from 'react';
import { Cross, Church, Users, Image as ImageIcon, BookOpen } from 'lucide-react';

interface DynamicImageProps {
  src?: string | null;
  alt?: string;
  className?: string;
  containerClassName?: string;
  type?: 'church' | 'person' | 'cross' | 'book' | 'generic';
  priority?: boolean;
}

export const DynamicImage: React.FC<DynamicImageProps> = ({
  src,
  alt = '',
  className = 'w-full h-full object-cover',
  containerClassName = '',
  type = 'generic',
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);

  const getFallbackIcon = () => {
    switch (type) {
      case 'church':
        return <Church className="w-12 h-12 text-slate-300 dark:text-slate-600" />;
      case 'person':
        return <Users className="w-12 h-12 text-slate-300 dark:text-slate-600" />;
      case 'cross':
        return <Cross className="w-12 h-12 text-slate-300 dark:text-slate-600" />;
      case 'book':
        return <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600" />;
      default:
        return <ImageIcon className="w-12 h-12 text-slate-300 dark:text-slate-600" />;
    }
  };

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full min-h-[120px] bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-slate-900 dark:via-slate-800 dark:to-slate-950 flex flex-col items-center justify-center p-4 text-center ${containerClassName}`}
      >
        <div className="p-3 bg-white/70 dark:bg-slate-800/70 rounded-2xl shadow-sm border border-slate-200/50 dark:border-slate-700/50 mb-2">
          {getFallbackIcon()}
        </div>
        {alt && (
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium line-clamp-1 max-w-[80%]">
            {alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setHasError(true)}
    />
  );
};

export default DynamicImage;
