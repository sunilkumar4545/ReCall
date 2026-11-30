import React from 'react';
import { Bold, Italic, Underline, Strikethrough, Code, Palette } from 'lucide-react';

interface BlogSelectionToolbarProps {
  position: { top: number; left: number } | null;
  onFormat: (command: string, value?: string) => void;
}

export const BlogSelectionToolbar: React.FC<BlogSelectionToolbarProps> = ({
  position,
  onFormat,
}) => {
  if (!position) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: `${position.top - 46}px`,
        left: `${Math.max(10, position.left)}px`,
        zIndex: 9999,
      }}
      className="flex items-center gap-0.5 bg-[#18181b] border border-neutral-700/80 rounded-lg shadow-xl p-1 text-neutral-200 backdrop-blur-md animate-in fade-in zoom-in-95 duration-100"
      onMouseDown={(e) => e.preventDefault()} // Prevent blur of selection
    >
      <button
        type="button"
        onClick={() => onFormat('bold')}
        className="p-1.5 hover:bg-neutral-800 rounded transition-colors text-neutral-300 hover:text-white"
        title="Bold (Ctrl+B)"
      >
        <Bold className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onFormat('italic')}
        className="p-1.5 hover:bg-neutral-800 rounded transition-colors text-neutral-300 hover:text-white"
        title="Italic (Ctrl+I)"
      >
        <Italic className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onFormat('underline')}
        className="p-1.5 hover:bg-neutral-800 rounded transition-colors text-neutral-300 hover:text-white"
        title="Underline (Ctrl+U)"
      >
        <Underline className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onFormat('strikeThrough')}
        className="p-1.5 hover:bg-neutral-800 rounded transition-colors text-neutral-300 hover:text-white"
        title="Strikethrough"
      >
        <Strikethrough className="w-3.5 h-3.5" />
      </button>

      <div className="w-[1px] h-4 bg-neutral-700 mx-1" />

      <button
        type="button"
        onClick={() => onFormat('formatBlock', '<pre>')}
        className="p-1.5 hover:bg-neutral-800 rounded transition-colors text-neutral-300 hover:text-white"
        title="Inline Code"
      >
        <Code className="w-3.5 h-3.5 text-amber-400" />
      </button>

      <button
        type="button"
        onClick={() => onFormat('hiliteColor', '#065f46')}
        className="p-1.5 hover:bg-neutral-800 rounded transition-colors text-emerald-400 hover:text-emerald-300"
        title="Green Highlight"
      >
        <Palette className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
