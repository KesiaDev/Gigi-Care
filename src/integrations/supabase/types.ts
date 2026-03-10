export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      documents: {
        Row: {
          created_at: string
          file_url: string
          id: string
          pet_id: string
          type: string
        }
        Insert: {
          created_at?: string
          file_url: string
          id?: string
          pet_id: string
          type?: string
        }
        Update: {
          created_at?: string
          file_url?: string
          id?: string
          pet_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          created_at: string
          deleted: boolean | null
          edited_at: string | null
          id: string
          pet_id: string
          read: boolean | null
          sender_email: string
          sender_type: string
        }
        Insert: {
          content: string
          created_at?: string
          deleted?: boolean | null
          edited_at?: string | null
          id?: string
          pet_id: string
          read?: boolean | null
          sender_email: string
          sender_type?: string
        }
        Update: {
          content?: string
          created_at?: string
          deleted?: boolean | null
          edited_at?: string | null
          id?: string
          pet_id?: string
          read?: boolean | null
          sender_email?: string
          sender_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          pet_id: string
          read: boolean
          title: string
          tutor_email: string
          type: string
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string
          pet_id: string
          read?: boolean
          title: string
          tutor_email: string
          type?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          pet_id?: string
          read?: boolean
          title?: string
          tutor_email?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      pets: {
        Row: {
          address: string | null
          age: number | null
          allergies: string | null
          behavior_notes: string | null
          breed: string | null
          created_at: string
          feeding_routine: string | null
          id: string
          loyalty_stamps: number
          medical_conditions: string | null
          medications: string | null
          name: string
          photo_url: string | null
          species: string
          status: string
          tags: string[] | null
          tutor_email: string | null
          tutor_name: string | null
          tutor_phone: string | null
          updated_at: string
          urgent_alert: string | null
          vet_name: string | null
          weight: number | null
        }
        Insert: {
          address?: string | null
          age?: number | null
          allergies?: string | null
          behavior_notes?: string | null
          breed?: string | null
          created_at?: string
          feeding_routine?: string | null
          id?: string
          loyalty_stamps?: number
          medical_conditions?: string | null
          medications?: string | null
          name: string
          photo_url?: string | null
          species?: string
          status?: string
          tags?: string[] | null
          tutor_email?: string | null
          tutor_name?: string | null
          tutor_phone?: string | null
          updated_at?: string
          urgent_alert?: string | null
          vet_name?: string | null
          weight?: number | null
        }
        Update: {
          address?: string | null
          age?: number | null
          allergies?: string | null
          behavior_notes?: string | null
          breed?: string | null
          created_at?: string
          feeding_routine?: string | null
          id?: string
          loyalty_stamps?: number
          medical_conditions?: string | null
          medications?: string | null
          name?: string
          photo_url?: string | null
          species?: string
          status?: string
          tags?: string[] | null
          tutor_email?: string | null
          tutor_name?: string | null
          tutor_phone?: string | null
          updated_at?: string
          urgent_alert?: string | null
          vet_name?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      sitter_settings: {
        Row: {
          key: string
          whatsapp: string | null
          instagram_url: string | null
          instagram_handle: string | null
          full_name: string | null
          brand_name: string | null
          sitter_name: string | null
          location: string | null
          footer_subtitle: string | null
          updated_at: string
        }
        Insert: {
          key?: string
          whatsapp?: string | null
          instagram_url?: string | null
          instagram_handle?: string | null
          full_name?: string | null
          brand_name?: string | null
          sitter_name?: string | null
          location?: string | null
          footer_subtitle?: string | null
          updated_at?: string
        }
        Update: {
          key?: string
          whatsapp?: string | null
          instagram_url?: string | null
          instagram_handle?: string | null
          full_name?: string | null
          brand_name?: string | null
          sitter_name?: string | null
          location?: string | null
          footer_subtitle?: string | null
          updated_at?: string
        }
        Relationships: []
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vaccines: {
        Row: {
          created_at: string
          date_administered: string
          expiration_date: string | null
          id: string
          name: string
          notes: string | null
          pet_id: string
        }
        Insert: {
          created_at?: string
          date_administered?: string
          expiration_date?: string | null
          id?: string
          name: string
          notes?: string | null
          pet_id: string
        }
        Update: {
          created_at?: string
          date_administered?: string
          expiration_date?: string | null
          id?: string
          name?: string
          notes?: string | null
          pet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vaccines_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_photos: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          pet_id: string
          photo_url: string
          visit_id: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          pet_id: string
          photo_url: string
          visit_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          pet_id?: string
          photo_url?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_photos_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_photos_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_ratings: {
        Row: {
          created_at: string
          feedback: string | null
          id: string
          pet_id: string
          rating: number
          tutor_email: string
          visit_id: string
        }
        Insert: {
          created_at?: string
          feedback?: string | null
          id?: string
          pet_id: string
          rating: number
          tutor_email: string
          visit_id: string
        }
        Update: {
          created_at?: string
          feedback?: string | null
          id?: string
          pet_id?: string
          rating?: number
          tutor_email?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_ratings_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_ratings_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: true
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visits: {
        Row: {
          behavior_status: string | null
          created_at: string
          date: string
          duration: number | null
          evacuation_status: string | null
          food_status: string | null
          id: string
          live_status: string | null
          medication_given: boolean | null
          notes: string | null
          pet_id: string
          water_status: string | null
        }
        Insert: {
          behavior_status?: string | null
          created_at?: string
          date?: string
          duration?: number | null
          evacuation_status?: string | null
          food_status?: string | null
          id?: string
          live_status?: string | null
          medication_given?: boolean | null
          notes?: string | null
          pet_id: string
          water_status?: string | null
        }
        Update: {
          behavior_status?: string | null
          created_at?: string
          date?: string
          duration?: number | null
          evacuation_status?: string | null
          food_status?: string | null
          id?: string
          live_status?: string | null
          medication_given?: boolean | null
          notes?: string | null
          pet_id?: string
          water_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visits_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      weight_history: {
        Row: {
          id: string
          pet_id: string
          recorded_at: string
          weight: number
        }
        Insert: {
          id?: string
          pet_id: string
          recorded_at?: string
          weight: number
        }
        Update: {
          id?: string
          pet_id?: string
          recorded_at?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "weight_history_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_user_email: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
