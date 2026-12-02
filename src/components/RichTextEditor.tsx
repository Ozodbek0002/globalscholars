"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Code,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Subscript,
  Superscript,
  Underline,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Matnni kiriting...",
  minHeight = 160,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const savedRangeRef = useRef<Range | null>(null);

  useEffect(() => {
    if (!sourceMode && editorRef.current) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || "";
      }
    }
  }, [value, sourceMode]);

  function exec(command: string, commandValue?: string) {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function handleOpenLink() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    setLinkUrl("https://");
    setLinkModalOpen(true);
  }

  function applyLink() {
    if (editorRef.current && savedRangeRef.current) {
      editorRef.current.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      }
    }
    if (linkUrl.trim()) {
      exec("createLink", linkUrl.trim());
    }
    setLinkModalOpen(false);
  }

  function handleToggleHeading() {
    const sel = window.getSelection();
    const anchor = sel?.anchorNode?.parentElement?.closest("h3");
    exec("formatBlock", anchor ? "P" : "H3");
  }

  function handleToggleSource() {
    if (sourceMode) {
      setSourceMode(false);
    } else {
      setSourceMode(true);
    }
  }

  return (
    <div className="border border-slate-300 rounded-md overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#0f2a57] focus-within:border-[#0f2a57]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-slate-50 border-b border-slate-200">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("bold");
          }}
          disabled={sourceMode}
          title="Bold (Ctrl+B)"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("italic");
          }}
          disabled={sourceMode}
          title="Italic (Ctrl+I)"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("underline");
          }}
          disabled={sourceMode}
          title="Underline"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Underline className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("superscript");
          }}
          disabled={sourceMode}
          title="Superscript"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Superscript className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("subscript");
          }}
          disabled={sourceMode}
          title="Subscript"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Subscript className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            handleToggleHeading();
          }}
          disabled={sourceMode}
          title="Heading (H3)"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Heading3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            handleOpenLink();
          }}
          disabled={sourceMode}
          title="Insert Link"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("formatBlock", "BLOCKQUOTE");
          }}
          disabled={sourceMode}
          title="Blockquote"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <Quote className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("insertUnorderedList");
          }}
          disabled={sourceMode}
          title="Bulleted List"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("insertOrderedList");
          }}
          disabled={sourceMode}
          title="Numbered List"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-slate-300 mx-1" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            exec("removeFormat");
          }}
          disabled={sourceMode}
          title="Clear Formatting"
          className="p-1.5 rounded hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>

        <div className="ml-auto">
          <button
            type="button"
            onClick={handleToggleSource}
            title="HTML Source"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium cursor-pointer ${
              sourceMode
                ? "bg-[#0f2a57] text-white"
                : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>HTML</span>
          </button>
        </div>
      </div>

      {/* Inline Link Input */}
      {linkModalOpen && (
        <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-b border-blue-200">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 px-2.5 py-1 border border-slate-300 rounded text-xs bg-white"
          />
          <button
            type="button"
            onClick={applyLink}
            className="px-2.5 py-1 rounded bg-[#0f2a57] text-white text-xs font-semibold cursor-pointer"
          >
            OK
          </button>
          <button
            type="button"
            onClick={() => setLinkModalOpen(false)}
            className="px-2 py-1 rounded border border-slate-300 bg-white text-xs cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Editor Body */}
      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight }}
          className="w-full p-3.5 text-xs font-mono text-slate-800 focus:outline-none resize-y"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(e) => onChange((e.currentTarget as HTMLDivElement).innerHTML)}
          style={{ minHeight }}
          className="rich-content p-3.5 text-sm text-slate-800 focus:outline-none max-h-[380px] overflow-y-auto"
        />
      )}
    </div>
  );
}
