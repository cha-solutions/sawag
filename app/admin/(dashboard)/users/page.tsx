import { UserList } from "@/components/admin/users/user-list"
import { createClientServer } from "@/lib/supabase-server"

export default async function UserManagementPage() {
  const supabase = await createClientServer()
  const { data: { user } } = await supabase.auth.getUser()

  // We can pass initial data if we want, but UserList fetches its own data currently.
  // For consistency with other pages that are server components fetching data, we could refactor.
  // But for now, let's just render UserList which we will style.

  return (
    <UserList />
  )
}
