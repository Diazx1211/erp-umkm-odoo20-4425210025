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
      account_move: {
        Row: {
          amount_total: number
          created_at: string
          id: number
          move_type: string
          name: string
          partner_id: number | null
          purchase_order_id: number | null
          sale_order_id: number | null
          state: string
        }
        ComputedFields: never
        Insert: {
          amount_total?: number
          created_at?: string
          id?: number
          move_type: string
          name: string
          partner_id?: number | null
          purchase_order_id?: number | null
          sale_order_id?: number | null
          state?: string
        }
        Update: {
          amount_total?: number
          created_at?: string
          id?: number
          move_type?: string
          name?: string
          partner_id?: number | null
          purchase_order_id?: number | null
          sale_order_id?: number | null
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_move_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "res_partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_move_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_order"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_move_sale_order_id_fkey"
            columns: ["sale_order_id"]
            isOneToOne: false
            referencedRelation: "sale_order"
            referencedColumns: ["id"]
          },
        ]
      }
      product_product: {
        Row: {
          created_at: string
          id: number
          list_price: number
          name: string
          qty_available: number
          standard_price: number
          website_published: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          list_price?: number
          name: string
          qty_available?: number
          standard_price?: number
          website_published?: boolean
        }
        Update: {
          created_at?: string
          id?: number
          list_price?: number
          name?: string
          qty_available?: number
          standard_price?: number
          website_published?: boolean
        }
        Relationships: []
      }
      purchase_order: {
        Row: {
          date_order: string
          id: number
          name: string
          partner_id: number
          state: string
        }
        ComputedFields: never
        Insert: {
          date_order?: string
          id?: number
          name?: string
          partner_id: number
          state?: string
        }
        Update: {
          date_order?: string
          id?: number
          name?: string
          partner_id?: number
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "res_partner"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_order_line: {
        Row: {
          id: number
          order_id: number
          price_unit: number
          product_id: number
          product_qty: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          order_id: number
          price_unit?: number
          product_id: number
          product_qty?: number
        }
        Update: {
          id?: number
          order_id?: number
          price_unit?: number
          product_id?: number
          product_qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_line_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "purchase_order"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_line_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_product"
            referencedColumns: ["id"]
          },
        ]
      }
      res_partner: {
        Row: {
          created_at: string
          customer_rank: number
          email: string | null
          id: number
          name: string
          supplier_rank: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_rank?: number
          email?: string | null
          id?: number
          name: string
          supplier_rank?: number
        }
        Update: {
          created_at?: string
          customer_rank?: number
          email?: string | null
          id?: number
          name?: string
          supplier_rank?: number
        }
        Relationships: []
      }
      sale_order: {
        Row: {
          date_order: string
          id: number
          name: string
          origin: string
          partner_id: number
          state: string
        }
        ComputedFields: never
        Insert: {
          date_order?: string
          id?: number
          name?: string
          origin?: string
          partner_id: number
          state?: string
        }
        Update: {
          date_order?: string
          id?: number
          name?: string
          origin?: string
          partner_id?: number
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "sale_order_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "res_partner"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_order_line: {
        Row: {
          id: number
          order_id: number
          price_unit: number
          product_id: number
          product_uom_qty: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          order_id: number
          price_unit?: number
          product_id: number
          product_uom_qty?: number
        }
        Update: {
          id?: number
          order_id?: number
          price_unit?: number
          product_id?: number
          product_uom_qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "sale_order_line_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "sale_order"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_order_line_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_product"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_move: {
        Row: {
          id: number
          picking_id: number
          product_id: number
          product_uom_qty: number
          state: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          picking_id: number
          product_id: number
          product_uom_qty?: number
          state?: string
        }
        Update: {
          id?: number
          picking_id?: number
          product_id?: number
          product_uom_qty?: number
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_move_picking_id_fkey"
            columns: ["picking_id"]
            isOneToOne: false
            referencedRelation: "stock_picking"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_move_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_product"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_picking: {
        Row: {
          created_at: string
          id: number
          name: string
          origin: string | null
          partner_id: number | null
          picking_type: string
          state: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          name?: string
          origin?: string | null
          partner_id?: number | null
          picking_type: string
          state?: string
        }
        Update: {
          created_at?: string
          id?: number
          name?: string
          origin?: string | null
          partner_id?: number | null
          picking_type?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_picking_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "res_partner"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirm_purchase_order: {
        Args: { p_order_id: number }
        Returns: undefined
      }
      confirm_sale_order: { Args: { p_order_id: number }; Returns: undefined }
      create_website_order: {
        Args: { p_lines: Json; p_partner_id: number }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
