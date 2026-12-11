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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_activity: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          summary?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      admin_allowlist: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          admin_notes: string
          adults: number
          arrival: string
          board_preference: string
          child_ages: number[]
          consent: boolean
          country: string
          created_at: string
          departure: string
          display_currency: string
          email: string
          extras: string
          guest_name: string
          id: string
          language: string
          phone: string
          promo_code: string
          rate_currency: string
          room_preference: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          adults: number
          arrival: string
          board_preference?: string
          child_ages?: number[]
          consent: boolean
          country?: string
          created_at?: string
          departure: string
          display_currency: string
          email: string
          extras?: string
          guest_name: string
          id: string
          language: string
          phone?: string
          promo_code?: string
          rate_currency?: string
          room_preference?: string
          status?: string
        }
        Update: {
          admin_notes?: string
          adults?: number
          arrival?: string
          board_preference?: string
          child_ages?: number[]
          consent?: boolean
          country?: string
          created_at?: string
          departure?: string
          display_currency?: string
          email?: string
          extras?: string
          guest_name?: string
          id?: string
          language?: string
          phone?: string
          promo_code?: string
          rate_currency?: string
          room_preference?: string
          status?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          admin_notes: string
          consent: boolean
          created_at: string
          email: string
          guest_name: string
          id: string
          kind: string
          language: string
          message: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string
          consent: boolean
          created_at?: string
          email: string
          guest_name: string
          id: string
          kind: string
          language: string
          message: string
          status?: string
        }
        Update: {
          admin_notes?: string
          consent?: boolean
          created_at?: string
          email?: string
          guest_name?: string
          id?: string
          kind?: string
          language?: string
          message?: string
          status?: string
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          currency: string
          tnd_per_unit: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          currency: string
          tnd_per_unit: number
          updated_at?: string
        }
        Update: {
          currency?: string
          tnd_per_unit?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          avatar_url: string
          display_name: string
          id: string
          job_title: string
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          avatar_url?: string
          display_name?: string
          id: string
          job_title?: string
          phone?: string
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          avatar_url?: string
          display_name?: string
          id?: string
          job_title?: string
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      room_photos: {
        Row: {
          alt_ar: string
          alt_en: string
          alt_fr: string
          created_at: string
          id: string
          room_id: string
          sort_order: number
          storage_path: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_ar: string
          alt_en: string
          alt_fr: string
          created_at?: string
          id?: string
          room_id: string
          sort_order?: number
          storage_path?: string | null
          url: string
        }
        Update: {
          alt_ar?: string
          alt_en?: string
          alt_fr?: string
          created_at?: string
          id?: string
          room_id?: string
          sort_order?: number
          storage_path?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_photos_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "room_types"
            referencedColumns: ["id"]
          },
        ]
      }
      room_types: {
        Row: {
          active: boolean
          default_adults: number
          description_ar: string
          description_en: string
          description_fr: string
          id: string
          name_ar: string
          name_en: string
          name_fr: string
          rate_note_ar: string
          rate_note_en: string
          rate_note_fr: string
          sort_order: number
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          default_adults?: number
          description_ar: string
          description_en: string
          description_fr: string
          id: string
          name_ar: string
          name_en: string
          name_fr: string
          rate_note_ar: string
          rate_note_en: string
          rate_note_fr: string
          sort_order?: number
          source?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          default_adults?: number
          description_ar?: string
          description_en?: string
          description_fr?: string
          id?: string
          name_ar?: string
          name_en?: string
          name_fr?: string
          rate_note_ar?: string
          rate_note_en?: string
          rate_note_fr?: string
          sort_order?: number
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      seasonal_rates: {
        Row: {
          active: boolean
          ais: number
          dp: number | null
          ends_on: string
          family_supplement: number
          id: string
          junior_supplement: number
          minimum_nights: number
          sea_supplement: number
          single_supplement: number
          starts_on: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          ais: number
          dp?: number | null
          ends_on: string
          family_supplement: number
          id?: string
          junior_supplement: number
          minimum_nights?: number
          sea_supplement: number
          single_supplement: number
          starts_on: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          ais?: number
          dp?: number | null
          ends_on?: string
          family_supplement?: number
          id?: string
          junior_supplement?: number
          minimum_nights?: number
          sea_supplement?: number
          single_supplement?: number
          starts_on?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_images: {
        Row: {
          active: boolean
          alt_ar: string
          alt_en: string
          alt_fr: string
          id: string
          slot: string
          sort_order: number
          storage_path: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          alt_ar: string
          alt_en: string
          alt_fr: string
          id?: string
          slot: string
          sort_order?: number
          storage_path?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          active?: boolean
          alt_ar?: string
          alt_en?: string
          alt_fr?: string
          id?: string
          slot?: string
          sort_order?: number
          storage_path?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
