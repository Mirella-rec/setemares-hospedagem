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
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          description: string | null
          kind: Database["public"]["Enums"]["coupon_kind"]
          min_nights: number | null
          room_type_slugs: string[] | null
          rule_message: string | null
          updated_at: string
          valid_from: string | null
          valid_to: string | null
          value: number | null
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          description?: string | null
          kind: Database["public"]["Enums"]["coupon_kind"]
          min_nights?: number | null
          room_type_slugs?: string[] | null
          rule_message?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_to?: string | null
          value?: number | null
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          description?: string | null
          kind?: Database["public"]["Enums"]["coupon_kind"]
          min_nights?: number | null
          room_type_slugs?: string[] | null
          rule_message?: string | null
          updated_at?: string
          valid_from?: string | null
          valid_to?: string | null
          value?: number | null
        }
        Relationships: []
      }
      guests: {
        Row: {
          birth_date: string | null
          created_at: string
          document: string | null
          email: string | null
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          profile_id: string | null
          updated_at: string
        }
        Insert: {
          birth_date?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          updated_at?: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guests_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          active: boolean
          badge: string | null
          check_in: string | null
          check_out: string | null
          coupon_code: string | null
          created_at: string
          description: string | null
          id: string
          includes: string[]
          name: string
          period_label: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          badge?: string | null
          check_in?: string | null
          check_out?: string | null
          coupon_code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          includes?: string[]
          name: string
          period_label?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          badge?: string | null
          check_in?: string | null
          check_out?: string | null
          coupon_code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          includes?: string[]
          name?: string
          period_label?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "packages_coupon_code_fkey"
            columns: ["coupon_code"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["code"]
          },
        ]
      }
      pricing_settings: {
        Row: {
          deposit_rate: number
          free_cancel_days: number
          hold_hours: number
          id: boolean
          max_guests: number
          pix_discount: number
          updated_at: string
          weekend_days: number[]
          weekend_multiplier: number
        }
        Insert: {
          deposit_rate?: number
          free_cancel_days?: number
          hold_hours?: number
          id?: boolean
          max_guests?: number
          pix_discount?: number
          updated_at?: string
          weekend_days?: number[]
          weekend_multiplier?: number
        }
        Update: {
          deposit_rate?: number
          free_cancel_days?: number
          hold_hours?: number
          id?: boolean
          max_guests?: number
          pix_discount?: number
          updated_at?: string
          weekend_days?: number[]
          weekend_multiplier?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      reservations: {
        Row: {
          adults: number
          arrival_window: string | null
          check_in: string
          check_out: string
          children: number
          code: string | null
          coupon_code: string | null
          created_at: string
          created_by: string | null
          deposit: number | null
          discount: number
          expires_at: string | null
          guest_id: string
          id: string
          notes: string | null
          price_breakdown: Json | null
          rate: Database["public"]["Enums"]["booking_rate"] | null
          room_id: string
          source: Database["public"]["Enums"]["booking_source"]
          status: Database["public"]["Enums"]["reservation_status"]
          stay: unknown
          total_amount: number
          updated_at: string
        }
        Insert: {
          adults?: number
          arrival_window?: string | null
          check_in: string
          check_out: string
          children?: number
          code?: string | null
          coupon_code?: string | null
          created_at?: string
          created_by?: string | null
          deposit?: number | null
          discount?: number
          expires_at?: string | null
          guest_id: string
          id?: string
          notes?: string | null
          price_breakdown?: Json | null
          rate?: Database["public"]["Enums"]["booking_rate"] | null
          room_id: string
          source?: Database["public"]["Enums"]["booking_source"]
          status?: Database["public"]["Enums"]["reservation_status"]
          stay?: unknown
          total_amount?: number
          updated_at?: string
        }
        Update: {
          adults?: number
          arrival_window?: string | null
          check_in?: string
          check_out?: string
          children?: number
          code?: string | null
          coupon_code?: string | null
          created_at?: string
          created_by?: string | null
          deposit?: number | null
          discount?: number
          expires_at?: string | null
          guest_id?: string
          id?: string
          notes?: string | null
          price_breakdown?: Json | null
          rate?: Database["public"]["Enums"]["booking_rate"] | null
          room_id?: string
          source?: Database["public"]["Enums"]["booking_source"]
          status?: Database["public"]["Enums"]["reservation_status"]
          stay?: unknown
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_types: {
        Row: {
          active: boolean
          area_m2: number | null
          badge: string | null
          base_price: number
          beds: string | null
          capacity: number
          created_at: string
          description: string | null
          highlight: string | null
          id: string
          name: string
          photos: string[]
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          area_m2?: number | null
          badge?: string | null
          base_price: number
          beds?: string | null
          capacity: number
          created_at?: string
          description?: string | null
          highlight?: string | null
          id?: string
          name: string
          photos?: string[]
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          area_m2?: number | null
          badge?: string | null
          base_price?: number
          beds?: string | null
          capacity?: number
          created_at?: string
          description?: string | null
          highlight?: string | null
          id?: string
          name?: string
          photos?: string[]
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      rooms: {
        Row: {
          created_at: string
          floor: number | null
          id: string
          notes: string | null
          number: string
          room_type_id: string
          status: Database["public"]["Enums"]["room_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          floor?: number | null
          id?: string
          notes?: string | null
          number: string
          room_type_id: string
          status?: Database["public"]["Enums"]["room_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          floor?: number | null
          id?: string
          notes?: string | null
          number?: string
          room_type_id?: string
          status?: Database["public"]["Enums"]["room_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rooms_room_type_id_fkey"
            columns: ["room_type_id"]
            isOneToOne: false
            referencedRelation: "room_types"
            referencedColumns: ["id"]
          },
        ]
      }
      seasons: {
        Row: {
          created_at: string
          ends_on: string
          id: string
          min_nights: number
          multiplier: number
          name: string
          priority: number
          starts_on: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          ends_on: string
          id?: string
          min_nights?: number
          multiplier?: number
          name: string
          priority?: number
          starts_on: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_on?: string
          id?: string
          min_nights?: number
          multiplier?: number
          name?: string
          priority?: number
          starts_on?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      available_room_types: {
        Args: { p_check_in: string; p_check_out: string; p_guests?: number }
        Returns: {
          available_rooms: number
          base_price: number
          capacity: number
          description: string
          id: string
          name: string
          nights: number
          photos: string[]
          total_price: number
        }[]
      }
      create_reservation: {
        Args: {
          p_adults?: number
          p_check_in: string
          p_check_out: string
          p_children?: number
          p_notes?: string
          p_room_type_id: string
        }
        Returns: string
      }
      expire_stale_reservations: { Args: never; Returns: number }
      is_admin: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
    }
    Enums: {
      booking_rate: "flex" | "pix"
      booking_source: "site" | "admin"
      coupon_kind: "percent" | "cheapest_night_free"
      reservation_status:
        | "pending"
        | "deposit_paid"
        | "confirmed"
        | "checked_in"
        | "checked_out"
        | "cancelled"
        | "expired"
      room_status: "available" | "maintenance" | "inactive"
      user_role: "admin" | "staff" | "guest"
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
      booking_rate: ["flex", "pix"],
      booking_source: ["site", "admin"],
      coupon_kind: ["percent", "cheapest_night_free"],
      reservation_status: [
        "pending",
        "deposit_paid",
        "confirmed",
        "checked_in",
        "checked_out",
        "cancelled",
        "expired",
      ],
      room_status: ["available", "maintenance", "inactive"],
      user_role: ["admin", "staff", "guest"],
    },
  },
} as const
