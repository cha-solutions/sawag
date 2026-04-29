"use client"

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { ArrowRight, Check, Facebook, Globe, Instagram, Phone as WhatsApp, Youtube } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

// Custom TikTok icon since Lucide doesn't provide one by default.
const TikTok = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .57.04.84.11V9.5a6.33 6.33 0 0 0-3.15-.34 6.34 6.34 0 0 0-5.41 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.03a8.27 8.27 0 0 0 5.04 1.71v-4.05z"/>
  </svg>
);

const ICON_MAP: Record<string, any> = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  whatsapp: WhatsApp,
  website: Globe,
  tiktok: TikTok,
};

export function PulseLinkCard({ social }: { social: any }) {
  const [copied, setCopied] = useState(false);
  const IconComponent = ICON_MAP[social?.name?.toLowerCase()] || Globe;

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!social.link) return;

    try {
      await navigator.clipboard.writeText(social.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);

      toast.success("Copied to clipboard", {
        description: `${social.name} link is ready to paste anywhere.`,
        duration: 2600,
      });
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <div 
      onClick={handleCopyLink} 
      className="block group cursor-pointer"
    >
      <Card 
        className={cn(
          "p-1 rounded-[2.2rem] border-none shadow-lg group-hover:shadow-2xl group-hover:scale-[1.02] transition-all duration-300 relative overflow-hidden",
          "bg-gradient-to-r",
          social.color_gradient || "from-slate-400 to-slate-600"
        )}
      >
        <div className="bg-white m-[2px] rounded-[2.1rem] p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-inner",
                    "bg-gradient-to-br",
                    social.color_gradient || "from-slate-400 to-slate-600"
                )}>
                    {social.logo_name?.startsWith('/') ? (
                        <img src={social.logo_name} alt={social.name} className="w-7 h-7 object-contain" />
                    ) : (
                        <IconComponent className="w-7 h-7" strokeWidth={2.5} />
                    )}
                </div>
                <div className="flex flex-col text-left">
                    <span className="font-black text-slate-800 text-lg leading-none mb-1 uppercase tracking-tight">
                        {social.name}
                    </span>
                </div>
            </div>
            {copied ? (
              <Check className="w-6 h-6 text-emerald-500 animate-in zoom-in-50 duration-200" />
            ) : (
              <ArrowRight className="w-6 h-6 text-slate-300 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
            )}
        </div>
      </Card>
    </div>
  );
}
