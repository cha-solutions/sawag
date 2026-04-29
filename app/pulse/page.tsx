import { createClientServer } from "@/lib/supabase-server";
import { Badge } from "@/components/ui/badge";

import { PulseLinkCard } from "@/components/PulseLinkCard";

export const dynamic = 'force-dynamic';

async function getSocialMedia() {
  const supabase = await createClientServer()
  
  // Fetch dynamic links
  const { data: socials } = await supabase
    .from('social_media')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  // Fetch the about site setting
  const { data: siteSettings } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'social_links')
    .maybeSingle()

  return {
    socials: socials || [],
    about: siteSettings?.value?.about || "Discover the world of N'Junior - Premium Clay Bricks for all ages."
  }
}

export default async function PulsePage() {
  const { socials, about } = await getSocialMedia()

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center py-12 px-4 selection:bg-primary selection:text-white">
      {/* Decorative pulse circles */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl animate-pulse -z-10" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl -z-10" />
      
      {/* Header Container */}
      <div className="w-full max-w-lg flex flex-col items-center mb-10 text-center gap-4">
         <div className="w-24 h-24 bg-white rounded-[2rem] shadow-2xl flex items-center justify-center p-4 mb-4 border-4 border-primary/20 hover:scale-110 transition-transform cursor-pointer">
            <img src="/logos/logo-icon.svg" alt="N'Junior Logo" className="w-full h-full object-contain" />
         </div>
         <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1 rounded-full text-xs font-black tracking-widest uppercase">
            Official Pulse
         </Badge>
         <h1 className="text-5xl font-black font-heading text-primary bg-clip-text">
            N'Junior
         </h1>
         <p className="text-lg font-medium text-foreground/80 leading-relaxed max-w-sm">
            {about}
         </p>
      </div>

      {/* Links Container */}
      <div className="w-full max-w-lg space-y-4 px-2">
         {socials.map((social: any) => (
           <PulseLinkCard 
             key={social.id}
             social={social}
           />
         ))}
      </div>

      {/* Footer / QR info */}
      <footer className="mt-20 text-center opacity-40 hover:opacity-100 transition-opacity">
         <p className="text-xs font-bold uppercase tracking-[0.2em]">
            Build • Play • Learn • Reuse
         </p>
         <p className="text-[10px] mt-4 font-mono">
            © {new Date().getFullYear()} N'Junior Algeria
         </p>
      </footer>
    </div>
  );
}
