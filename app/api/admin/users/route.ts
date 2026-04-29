import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, hasPermission } from '@/lib/supabase-server'

export async function POST(req: NextRequest) {
  try {
    // 1. Check for administrative permission
    const canManage = await hasPermission('users:manage')
    if (!canManage) {
      return NextResponse.json({ error: 'Unauthorized: Missing permission users:manage' }, { status: 403 })
    }

    const { email, password, full_name, role, phone, address, gender } = await req.json()

    if (!email || !password || !full_name || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const adminClient = await createAdminClient()

    // 2. Create user in auth.users
    const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name }
    })

    if (authError) throw authError

    // 3. Create profile entry (if not already handled by a trigger, but we'll do it explicitly for robustness)
    const { error: profileError } = await adminClient
      .from('profiles')
      .upsert({
        id: authUser.user.id,
        full_name,
        email,
        role,
        phone,
        address,
        gender,
        avatar_url: `https://api.dicebear.com/7.x/identicon/svg?seed=${full_name}`
      })

    if (profileError) throw profileError

    return NextResponse.json({ 
      message: 'User created successfully', 
      user: { id: authUser.user.id, email, full_name, role } 
    })

  } catch (error: any) {
    console.error('[Admin User API Error]:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
