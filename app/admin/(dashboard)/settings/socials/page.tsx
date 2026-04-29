'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { 
  Facebook, 
  Instagram, 
  Youtube, 
  Phone as WhatsApp, 
  Globe, 
  Save, 
  Loader2, 
  Share2,
  ExternalLink
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

export default function SocialSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [links, setLinks] = useState<{ about: string, socials: any[] }>({
    about: '',
    socials: []
  })

  useEffect(() => {
    async function fetchLinks() {
      try {
        const res = await fetch('/api/admin/settings/socials?all=1')
        const data = await res.json()
        if (data && !data.error) {
          setLinks(prev => ({ ...prev, ...data }))
        }
      } catch (err) {
        toast.error('Failed to load social links')
      } finally {
        setLoading(false)
      }
    }
    fetchLinks()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings/socials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(links)
      })
      if (res.ok) {
        toast.success('Social links updated successfully!')
      } else {
        throw new Error('Update failed')
      }
    } catch (err) {
      toast.error('Failed to update social links')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <AdminPageHeader 
        title="Social Media & Pulse"
        description="Manage the links and info visible on your public QR landing page."
        icon={Share2}
        actions={
          <Button asChild variant="outline" className="gap-2 rounded-full">
            <Link href="/pulse" target="_blank">
               <ExternalLink className="w-4 h-4" />
               View Public Page
            </Link>
          </Button>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Branding & About */}
        <Card className="p-8 rounded-[2rem] border-none shadow-xl shadow-slate-200/50">
           <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                 <Globe className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black font-heading">General Overview</h2>
           </div>
           
           <div className="space-y-4">
               <div className="space-y-2">
                 <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest px-1">About N'Junior</Label>
                 <Textarea 
                   value={links.about}
                   onChange={e => setLinks({ ...links, about: e.target.value })}
                   placeholder="Describe what N'Junior is about..."
                   className="min-h-[120px] rounded-[1.5rem] border-muted/20 focus:border-primary/50 transition-all font-medium"
                 />
                 <p className="text-[10px] text-muted-foreground font-bold px-1 italic">
                    This text appears at the top of your public social list page.
                 </p>
              </div>
           </div>
        </Card>

        {/* Social Links */}
        <Card className="p-8 rounded-[2rem] border-none shadow-xl shadow-slate-200/50">
           <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-accent/10 text-accent rounded-2xl">
                 <Share2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black font-heading">Social Channels</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {links.socials.map((social, index) => (
                <div key={social.id} className="space-y-2">
                   <Label className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                      <div className="w-7 h-7 bg-slate-800 flex items-center justify-center rounded-md overflow-hidden shrink-0 shadow-sm p-1">
                         {social.logo_name?.startsWith('/') ? (
                            <img src={social.logo_name} alt={social.name} className="w-full h-full object-contain" />
                         ) : (
                            <Share2 className="w-4 h-4 text-white" />
                         )}
                      </div>
                      {social.name} URL
                   </Label>
                   <Input 
                     value={social.link}
                     onChange={e => {
                       const newSocials = [...links.socials]
                       newSocials[index].link = e.target.value
                       setLinks({ ...links, socials: newSocials })
                     }}
                     placeholder={`https://${social.name.toLowerCase()}.com/...`}
                     className="rounded-xl border-muted/20 focus:border-primary/50 h-12"
                   />
                </div>
              ))}
           </div>
        </Card>

        {/* Submit */}
        <div className="flex justify-end pt-4">
           <Button 
             type="submit" 
             disabled={saving}
             className="w-full md:w-auto px-12 h-14 rounded-full bg-primary hover:bg-primary/90 text-white font-black text-lg gap-2 shadow-lg shadow-primary/20"
           >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save All Changes
           </Button>
        </div>
      </form>
    </div>
  )
}
