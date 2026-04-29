'use client'

import { useState, useEffect, useMemo } from "react";
import { Task, Profile } from "@/types/task-management";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Calendar, 
  User, 
  MoreHorizontal, 
  ExternalLink, 
  Clock,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { createBrowserClient } from '@supabase/ssr';
import { TaskDetailSheet } from "./task-detail-sheet";

interface TaskListViewProps {
  searchTerm: string;
  priorityFilter: string;
  onTaskClick: (task: Task) => void;
}

export function TaskListView({ searchTerm, priorityFilter, onTaskClick }: TaskListViewProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: boards } = await supabase.from('boards').select('id').limit(1);
      if (!boards?.[0]) return;

      const [tasksRes, profilesRes] = await Promise.all([
        supabase.from('tasks').select('*').eq('board_id', boards[0].id).order('created_at', { ascending: false }),
        supabase.from('profiles').select('*')
      ]);

      if (tasksRes.data) setTasks(tasksRes.data);
      if (profilesRes.data) setProfiles(profilesRes.data);
    } finally {
      setLoading(false);
    }
  }

  const profileMap = useMemo(() => {
    return profiles.reduce((acc, p) => {
      acc[p.id] = p;
      return acc;
    }, {} as Record<string, Profile>);
  }, [profiles]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const matchesSearch = !searchTerm || 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.assigned_to.some(id => profileMap[id]?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesPriority && matchesSearch;
    });
  }, [tasks, searchTerm, priorityFilter, profileMap]);

  function getPriorityBadge(priority: string) {
    const variants: Record<string, string> = {
      urgent: "bg-red-100 text-red-700 border-red-200",
      high: "bg-orange-100 text-orange-700 border-orange-200",
      medium: "bg-blue-100 text-blue-700 border-blue-200",
      low: "bg-slate-100 text-slate-700 border-slate-200",
    };
    return (
      <Badge variant="outline" className={`capitalize font-bold border ${variants[priority] || ""}`}>
        {priority}
      </Badge>
    );
  }

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading tasks...</div>;
  }

  return (
    <div className="bg-white h-full overflow-y-auto">
      <Table>
        <TableHeader className="bg-muted/50 sticky top-0 z-10">
          <TableRow className="hover:bg-transparent">
            <TableHead className="px-6 py-4 font-black">Title</TableHead>
            <TableHead className="px-6 py-4 font-black">Priority</TableHead>
            <TableHead className="px-6 py-4 font-black">Assignees</TableHead>
            <TableHead className="px-6 py-4 font-black">Due Date</TableHead>
            <TableHead className="px-6 py-4 font-black text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredTasks.map((task) => (
            <TableRow 
              key={task.id} 
              className="hover:bg-muted/5 cursor-pointer group"
              onClick={() => onTaskClick(task)}
            >
              <TableCell className="px-6 py-4">
                <div className="font-bold text-foreground group-hover:text-primary transition-colors">
                  {task.title}
                </div>
              </TableCell>
              <TableCell className="px-6 py-4">
                {getPriorityBadge(task.priority)}
              </TableCell>
              <TableCell className="px-6 py-4">
                <div className="flex -space-x-2">
                  {task.assigned_to.map((id) => (
                    <Avatar key={id} className="h-8 w-8 border-2 border-white shadow-sm">
                      <AvatarImage src={profileMap[id]?.avatar_url || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-black">
                        {profileMap[id]?.full_name?.[0].toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  {task.assigned_to.length === 0 && (
                     <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <User className="h-3 w-3" /> Unassigned
                     </div>
                  )}
                </div>
              </TableCell>
              <TableCell className="px-6 py-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
                  {task.due_date ? (
                    <>
                      <Calendar className="h-3 w-3" />
                      {format(new Date(task.due_date), "MMM d, yyyy")}
                    </>
                  ) : (
                    <span className="opacity-30">No due date</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="px-6 py-4 text-right">
                <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {filteredTasks.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                No tasks found matching your filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* Removed local TaskDetailSheet */}
    </div>
  );
}
