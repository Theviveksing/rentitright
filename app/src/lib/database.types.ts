export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            items: {
                Row: {
                    category: string
                    created_at: string | null
                    description: string | null
                    id: string
                    images: string[] | null
                    owner_id: string
                    price_per_day: number | null
                    price_to_buy: number | null
                    status: string | null
                    title: string
                    type: Database["public"]["Enums"]["item_type"]
                }
                Insert: {
                    category: string
                    created_at?: string | null
                    description?: string | null
                    id?: string
                    images?: string[] | null
                    owner_id: string
                    price_per_day?: number | null
                    price_to_buy?: number | null
                    status?: string | null
                    title: string
                    type: Database["public"]["Enums"]["item_type"]
                }
                Update: {
                    category?: string
                    created_at?: string | null
                    description?: string | null
                    id?: string
                    images?: string[] | null
                    owner_id?: string
                    price_per_day?: number | null
                    price_to_buy?: number | null
                    status?: string | null
                    title?: string
                    type?: Database["public"]["Enums"]["item_type"]
                }
                Relationships: [
                    {
                        foreignKeyName: "items_owner_id_fkey"
                        columns: ["owner_id"]
                        isOneToOne: false
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    },
                ]
            }
            profiles: {
                Row: {
                    avatar_url: string | null
                    created_at: string | null
                    full_name: string | null
                    id: string
                    updated_at: string | null
                }
                Insert: {
                    avatar_url?: string | null
                    created_at?: string | null
                    full_name?: string | null
                    id: string
                    updated_at?: string | null
                }
                Update: {
                    avatar_url?: string | null
                    created_at?: string | null
                    full_name?: string | null
                    id?: string
                    updated_at?: string | null
                }
                Relationships: []
            }
            transactions: {
                Row: {
                    consumer_id: string
                    created_at: string | null
                    end_date: string | null
                    id: string
                    item_id: string
                    provider_id: string
                    start_date: string | null
                    status: Database["public"]["Enums"]["transaction_status"] | null
                    total_amount: number
                    type: Database["public"]["Enums"]["transaction_type"]
                }
                Insert: {
                    consumer_id: string
                    created_at?: string | null
                    end_date?: string | null
                    id?: string
                    item_id: string
                    provider_id: string
                    start_date?: string | null
                    status?: Database["public"]["Enums"]["transaction_status"] | null
                    total_amount: number
                    type: Database["public"]["Enums"]["transaction_type"]
                }
                Update: {
                    consumer_id?: string
                    created_at?: string | null
                    end_date?: string | null
                    id?: string
                    item_id?: string
                    provider_id?: string
                    start_date?: string | null
                    status?: Database["public"]["Enums"]["transaction_status"] | null
                    total_amount?: number
                    type?: Database["public"]["Enums"]["transaction_type"]
                }
                Relationships: [
                    {
                        foreignKeyName: "transactions_consumer_id_fkey"
                        columns: ["consumer_id"]
                        isOneToOne: false
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "transactions_item_id_fkey"
                        columns: ["item_id"]
                        isOneToOne: false
                        referencedRelation: "items"
                        referencedColumns: ["id"]
                    },
                    {
                        foreignKeyName: "transactions_provider_id_fkey"
                        columns: ["provider_id"]
                        isOneToOne: false
                        referencedRelation: "profiles"
                        referencedColumns: ["id"]
                    },
                ]
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            item_type: "rent" | "sale" | "both"
            transaction_status:
            | "pending"
            | "approved"
            | "rejected"
            | "completed"
            | "cancelled"
            transaction_type: "rent" | "buy"
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}
