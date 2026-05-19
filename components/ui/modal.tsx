import { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ background: "rgba(10, 20, 35, 0.4)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className={cn(
          "relative w-full rounded-[1.25rem] bg-white shadow-xl flex flex-col max-h-[90vh]",
          className || "max-w-lg"
        )}
        style={{ animation: "slideInUp 0.3s ease-out" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div 
          className="flex items-center justify-between px-6 py-5 border-b"
          style={{ borderColor: "hsl(220,15%,91%)" }}
        >
          <h2 className="text-[1.15rem] font-bold text-[#1e293b]">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4 text-[#64748b]" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
