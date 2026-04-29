import { NextRequest, NextResponse } from 'next/server'
import { createClientServer } from '@/lib/supabase-server'

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClientServer()
    const showAll = req.nextUrl.searchParams.get('all') === '1'
    
    // Fetch 'about' text from site_settings (we still use the 'social_links' key for this)
    const { data: siteSettingsData } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'social_links')
      .maybeSingle()
      
    // Fetch dynamic social entries
    let query = supabase
      .from('social_media')
      .select('*')
      .order('sort_order', { ascending: true })

    if (!showAll) {
      query = query.eq('is_active', true)
    }

    const { data: socials, error: socialError } = await query

    if (socialError) throw socialError

    return NextResponse.json({
      about: siteSettingsData?.value?.about || '',
      socials: socials || []
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const supabase = await createClientServer()
    
    // Check for admin/manager role
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !['admin', 'manager'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { about, socials } = body
    
    // 1. Update the 'about' text in site_settings
    if (about !== undefined) {
      // First try to get the existing to avoid overwriting everything else in the JSON if there is something
      const { data: current } = await supabase.from('site_settings').select('value').eq('key', 'social_links').maybeSingle()
      const newValue = { ...(current?.value || {}), about }
      
      await supabase
        .from('site_settings')
        .upsert({ 
          key: 'social_links', 
          value: newValue,
          updated_at: new Date().toISOString()
        }, { onConflict: 'key' })
    }

    // 2. Update all social_media rows
    if (Array.isArray(socials) && socials.length > 0) {
      // We upsert the array of items. 
      // Assuming the frontend sends the full rows including their IDs
      const { error: matchError } = await supabase
        .from('social_media')
        .upsert(
          socials.map((s: any) => ({
            id: s.id,
            name: s.name,
            link: s.link,
            logo_name: s.logo_name,
            color_gradient: s.color_gradient,
            is_active: s.is_active,
            sort_order: s.sort_order,
            updated_at: new Date().toISOString()
          }))
        )
      
      if (matchError) throw matchError
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
