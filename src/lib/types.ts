export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string | null
          email: string | null
          role: 'scrum_master' | 'team_member' | 'product_owner' | null
          created_at: string | null
        }
      }
      sprints: {
        Row: {
          id: string
          name: string
          goal: string | null
          start_date: string | null
          end_date: string | null
          status: 'active' | 'completed' | 'planned' | null
          created_by: string | null
          created_at: string | null
        }
      }
      action_items: {
        Row: {
          id: string
          sprint_id: string | null
          title: string
          description: string | null
          category: 'start' | 'stop' | 'continue' | null
          owner_id: string | null
          priority: 'high' | 'medium' | 'low' | null
          status: 'todo' | 'in_progress' | 'done' | null
          created_by: string | null
          created_at: string | null
          updated_at: string | null
        }
      }
    }
  }
}
