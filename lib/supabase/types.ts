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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          diff: Json | null
          entity: string
          entity_id: string | null
          id: string
          ip: string | null
          ua: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
          ip?: string | null
          ua?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
          ip?: string | null
          ua?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_blocks: {
        Row: {
          created_at: string
          end_date: string
          external_uid: string | null
          id: string
          property_id: string
          source: Database["public"]["Enums"]["availability_source"]
          start_date: string
          summary: string | null
        }
        Insert: {
          created_at?: string
          end_date: string
          external_uid?: string | null
          id?: string
          property_id: string
          source: Database["public"]["Enums"]["availability_source"]
          start_date: string
          summary?: string | null
        }
        Update: {
          created_at?: string
          end_date?: string
          external_uid?: string | null
          id?: string
          property_id?: string
          source?: Database["public"]["Enums"]["availability_source"]
          start_date?: string
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "availability_blocks_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          beds24_book_id: string | null
          check_in: string
          check_out: string
          cleaning_fee_eur: number
          created_at: string
          deposit_eur: number
          guest_email: string
          guest_name: string
          guest_phone: string | null
          guests_count: number
          id: string
          locale: Database["public"]["Enums"]["locale_code"]
          nightly_avg_eur: number
          nights: number
          notes: string | null
          payment_provider: Database["public"]["Enums"]["payment_provider"]
          property_id: string
          status: Database["public"]["Enums"]["booking_status"]
          total_eur: number
          updated_at: string
          viva_order_code: string | null
        }
        Insert: {
          beds24_book_id?: string | null
          check_in: string
          check_out: string
          cleaning_fee_eur?: number
          created_at?: string
          deposit_eur?: number
          guest_email: string
          guest_name: string
          guest_phone?: string | null
          guests_count?: number
          id?: string
          locale?: Database["public"]["Enums"]["locale_code"]
          nightly_avg_eur: number
          nights: number
          notes?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          property_id: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_eur: number
          updated_at?: string
          viva_order_code?: string | null
        }
        Update: {
          beds24_book_id?: string | null
          check_in?: string
          check_out?: string
          cleaning_fee_eur?: number
          created_at?: string
          deposit_eur?: number
          guest_email?: string
          guest_name?: string
          guest_phone?: string | null
          guests_count?: number
          id?: string
          locale?: Database["public"]["Enums"]["locale_code"]
          nightly_avg_eur?: number
          nights?: number
          notes?: string | null
          payment_provider?: Database["public"]["Enums"]["payment_provider"]
          property_id?: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_eur?: number
          updated_at?: string
          viva_order_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      cleaning_tasks: {
        Row: {
          assigned_to: string | null
          booking_id: string | null
          created_at: string
          id: string
          notes: string | null
          property_id: string
          scheduled_date: string
          status: Database["public"]["Enums"]["cleaning_status"]
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          booking_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          property_id: string
          scheduled_date: string
          status?: Database["public"]["Enums"]["cleaning_status"]
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          booking_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          property_id?: string
          scheduled_date?: string
          status?: Database["public"]["Enums"]["cleaning_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cleaning_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cleaning_tasks_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cleaning_tasks_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      ical_feeds: {
        Row: {
          active: boolean
          created_at: string
          feed_url: string
          id: string
          last_status: string | null
          last_synced_at: string | null
          property_id: string
          source: Database["public"]["Enums"]["ical_source"]
        }
        Insert: {
          active?: boolean
          created_at?: string
          feed_url: string
          id?: string
          last_status?: string | null
          last_synced_at?: string | null
          property_id: string
          source: Database["public"]["Enums"]["ical_source"]
        }
        Update: {
          active?: boolean
          created_at?: string
          feed_url?: string
          id?: string
          last_status?: string | null
          last_synced_at?: string | null
          property_id?: string
          source?: Database["public"]["Enums"]["ical_source"]
        }
        Relationships: [
          {
            foreignKeyName: "ical_feeds_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          locale: Database["public"]["Enums"]["locale_code"]
          message: string
          name: string
          phone: string | null
          property_id: string | null
          status: Database["public"]["Enums"]["inquiry_status"]
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          locale?: Database["public"]["Enums"]["locale_code"]
          message: string
          name: string
          phone?: string | null
          property_id?: string | null
          status?: Database["public"]["Enums"]["inquiry_status"]
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          locale?: Database["public"]["Enums"]["locale_code"]
          message?: string
          name?: string
          phone?: string | null
          property_id?: string | null
          status?: Database["public"]["Enums"]["inquiry_status"]
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_eur: number
          booking_id: string
          created_at: string
          currency: string
          id: string
          raw_webhook: Json | null
          status: string
          viva_transaction_id: string | null
        }
        Insert: {
          amount_eur: number
          booking_id: string
          created_at?: string
          currency?: string
          id?: string
          raw_webhook?: Json | null
          status: string
          viva_transaction_id?: string | null
        }
        Update: {
          amount_eur?: number
          booking_id?: string
          created_at?: string
          currency?: string
          id?: string
          raw_webhook?: Json | null
          status?: string
          viva_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_rules: {
        Row: {
          created_at: string
          end_date: string
          id: string
          min_nights: number | null
          nightly_price_eur: number
          property_id: string
          start_date: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          min_nights?: number | null
          nightly_price_eur: number
          property_id: string
          start_date: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          min_nights?: number | null
          nightly_price_eur?: number
          property_id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "pricing_rules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          address: string | null
          airbnb_listing_url: string | null
          area: string | null
          base_price_eur: number
          bathrooms: number
          bedrooms: number
          beds: number
          beds24_property_id: string | null
          beds24_room_id: string | null
          booking_listing_url: string | null
          city: string
          cleaning_fee_eur: number
          cover_image_path: string | null
          created_at: string
          cancellation_policy: string | null
          checkin_type: string | null
          checkin_time_end: string | null
          checkin_time_start: string | null
          checkout_time: string | null
          description: LocalizedText
          discount_28_day_pct: number | null
          discount_7_day_pct: number | null
          extra_person_price_eur: number | null
          getting_around: LocalizedText | null
          guest_access: LocalizedText | null
          guest_interaction: LocalizedText | null
          guests_included: number | null
          id: string
          lat: number | null
          lng: number | null
          lodging_tax_pct: number | null
          max_guests: number
          min_nights: number
          name: LocalizedText
          neighborhood_overview: LocalizedText | null
          other_notes: LocalizedText | null
          pet_fee_eur: number | null
          short_description: LocalizedText
          size_sqm: number | null
          slug: string
          space: LocalizedText | null
          status: Database["public"]["Enums"]["property_status"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          airbnb_listing_url?: string | null
          area?: string | null
          base_price_eur?: number
          bathrooms?: number
          bedrooms?: number
          beds?: number
          beds24_property_id?: string | null
          beds24_room_id?: string | null
          booking_listing_url?: string | null
          cancellation_policy?: string | null
          checkin_type?: string | null
          checkin_time_end?: string | null
          checkin_time_start?: string | null
          checkout_time?: string | null
          city: string
          cleaning_fee_eur?: number
          cover_image_path?: string | null
          created_at?: string
          description?: LocalizedText
          discount_28_day_pct?: number | null
          discount_7_day_pct?: number | null
          extra_person_price_eur?: number | null
          getting_around?: LocalizedText | null
          guest_access?: LocalizedText | null
          guest_interaction?: LocalizedText | null
          guests_included?: number | null
          id?: string
          lat?: number | null
          lng?: number | null
          lodging_tax_pct?: number | null
          max_guests?: number
          min_nights?: number
          name?: LocalizedText
          neighborhood_overview?: LocalizedText | null
          other_notes?: LocalizedText | null
          pet_fee_eur?: number | null
          short_description?: LocalizedText
          size_sqm?: number | null
          slug: string
          space?: LocalizedText | null
          status?: Database["public"]["Enums"]["property_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          airbnb_listing_url?: string | null
          area?: string | null
          base_price_eur?: number
          bathrooms?: number
          bedrooms?: number
          beds?: number
          beds24_property_id?: string | null
          beds24_room_id?: string | null
          booking_listing_url?: string | null
          cancellation_policy?: string | null
          checkin_type?: string | null
          checkin_time_end?: string | null
          checkin_time_start?: string | null
          checkout_time?: string | null
          city?: string
          cleaning_fee_eur?: number
          cover_image_path?: string | null
          created_at?: string
          description?: LocalizedText
          discount_28_day_pct?: number | null
          discount_7_day_pct?: number | null
          extra_person_price_eur?: number | null
          getting_around?: LocalizedText | null
          guest_access?: LocalizedText | null
          guest_interaction?: LocalizedText | null
          guests_included?: number | null
          id?: string
          lat?: number | null
          lng?: number | null
          lodging_tax_pct?: number | null
          max_guests?: number
          min_nights?: number
          name?: LocalizedText
          neighborhood_overview?: LocalizedText | null
          other_notes?: LocalizedText | null
          pet_fee_eur?: number | null
          short_description?: LocalizedText
          size_sqm?: number | null
          slug?: string
          space?: LocalizedText | null
          status?: Database["public"]["Enums"]["property_status"]
          updated_at?: string
        }
        Relationships: []
      }
      property_amenities: {
        Row: {
          amenity_key: string
          id: string
          property_id: string
        }
        Insert: {
          amenity_key: string
          id?: string
          property_id: string
        }
        Update: {
          amenity_key?: string
          id?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_amenities_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_images: {
        Row: {
          alt: LocalizedText
          created_at: string
          id: string
          is_cover: boolean
          property_id: string
          sort_order: number
          storage_path: string
        }
        Insert: {
          alt?: LocalizedText
          created_at?: string
          id?: string
          is_cover?: boolean
          property_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          alt?: LocalizedText
          created_at?: string
          id?: string
          is_cover?: boolean
          property_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_images_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      viva_webhook_log: {
        Row: {
          amount_eur: number | null
          detail: Json | null
          event_type_id: number | null
          id: number
          merchant_trns: string | null
          order_code: string | null
          outcome: string | null
          raw_body: string | null
          received_at: string
          transaction_id: string | null
        }
        Insert: {
          amount_eur?: number | null
          detail?: Json | null
          event_type_id?: number | null
          id?: never
          merchant_trns?: string | null
          order_code?: string | null
          outcome?: string | null
          raw_body?: string | null
          received_at?: string
          transaction_id?: string | null
        }
        Update: {
          amount_eur?: number | null
          detail?: Json | null
          event_type_id?: number | null
          id?: never
          merchant_trns?: string | null
          order_code?: string | null
          outcome?: string | null
          raw_body?: string | null
          received_at?: string
          transaction_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_availability: {
        Args: { p_from: string; p_property_id: string; p_to: string }
        Returns: {
          end_date: string
          start_date: string
        }[]
      }
      has_overlap: {
        Args: { p_check_in: string; p_check_out: string; p_property_id: string }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_staff: { Args: never; Returns: boolean }
    }
    Enums: {
      availability_source:
        | "airbnb"
        | "booking"
        | "direct"
        | "manual"
        | "cleaning"
      booking_status: "pending" | "confirmed" | "cancelled" | "completed"
      cleaning_status: "scheduled" | "in_progress" | "done" | "skipped"
      ical_source: "airbnb" | "booking" | "other"
      inquiry_status: "new" | "in_progress" | "handled" | "spam"
      locale_code: "el" | "en"
      payment_provider: "viva" | "external"
      property_status: "draft" | "active" | "paused"
      user_role: "admin" | "staff" | "cleaner" | "owner"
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

export type Property = Tables<"properties">
export type PropertyImage = Tables<"property_images">
export type PropertyAmenity = Tables<"property_amenities">
export type Booking = Tables<"bookings">
export type PricingRule = Tables<"pricing_rules">
export type IcalFeed = Tables<"ical_feeds">
export type AvailabilityBlock = Tables<"availability_blocks">
export type Inquiry = Tables<"inquiries">
export type CleaningTask = Tables<"cleaning_tasks">
export type Profile = Tables<"profiles">
export type Payment = Tables<"payments">

export type PropertyStatus = Enums<"property_status">
export type BookingStatus = Enums<"booking_status">
export type AvailabilitySource = Enums<"availability_source">
export type IcalSource = Enums<"ical_source">
export type InquiryStatus = Enums<"inquiry_status">
export type CleaningStatus = Enums<"cleaning_status">
export type Locale = Enums<"locale_code">
export type PaymentProvider = Enums<"payment_provider">
export type UserRole = Enums<"user_role">

// --- Custom Overrides ---
export type LocalizedText = { el?: string; en?: string } | null;
export type ICalSource = IcalSource;
export type ICalFeed = IcalFeed;
