import { Atom } from "lucide-react";

interface JournalCoverProps {
  abbreviation: string;
  name: string;
  issn?: string | null;
  color?: string;
}

export function JournalCover({
  abbreviation,
  name,
  issn,
  color = "#0f2a57",
}: JournalCoverProps) {
  return (
    <div
      className="w-full aspect-[3/4] rounded-md shadow-md p-4 flex flex-col justify-between text-white relative overflow-hidden border border-slate-200"
      style={{
        background: `linear-gradient(155deg, ${color} 0%, #0a1d3d 100%)`,
      }}
    >
      <div className="absolute -right-6 -bottom-6 opacity-10">
        <Atom className="w-36 h-36" />
      </div>

      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-blue-200 font-semibold border-b border-white/20 pb-2">
        <span>Global Scholars</span>
        <span>{issn ? `ISSN ${issn}` : "Open Access"}</span>
      </div>

      <div className="my-auto py-2">
        <div className="inline-block px-2 py-0.5 rounded bg-white/15 text-xs font-bold tracking-wider mb-2">
          {abbreviation}
        </div>
        <h3 className="text-sm font-bold leading-snug line-clamp-4">{name}</h3>
      </div>

      <div className="text-[10px] text-blue-200/90 border-t border-white/20 pt-2 flex items-center justify-between">
        <span>Peer Reviewed</span>
        <span>CC BY 4.0</span>
      </div>
    </div>
  );
}
