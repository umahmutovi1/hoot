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
    PostgrestVersion: "14.18"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      academic_periods: {
        Row: {
          academic_year_id: string | null
          created_at: string
          ends_on: string
          exam_session: string | null
          id: string
          kind: string
          starts_on: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          created_at?: string
          ends_on: string
          exam_session?: string | null
          id?: string
          kind: string
          starts_on: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          academic_year_id?: string | null
          created_at?: string
          ends_on?: string
          exam_session?: string | null
          id?: string
          kind?: string
          starts_on?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_periods_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      academic_years: {
        Row: {
          created_at: string
          ends_on: string
          id: string
          label: string
          starts_on: string
          updated_at: string
          user_id: string
          year_of_study: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_on: string
          id?: string
          label: string
          starts_on: string
          updated_at?: string
          user_id?: string
          year_of_study?: number | null
        }
        Update: {
          created_at?: string
          ends_on?: string
          id?: string
          label?: string
          starts_on?: string
          updated_at?: string
          user_id?: string
          year_of_study?: number | null
        }
        Relationships: []
      }
      ai_runs: {
        Row: {
          cached_tokens: number | null
          cost_usd: number | null
          created_at: string
          error: string | null
          id: string
          input_tokens: number | null
          model: string
          ok: boolean
          output_tokens: number | null
          provider: string
          task: Database["public"]["Enums"]["ai_task"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cached_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          error?: string | null
          id?: string
          input_tokens?: number | null
          model: string
          ok: boolean
          output_tokens?: number | null
          provider: string
          task: Database["public"]["Enums"]["ai_task"]
          user_id?: string
        }
        Update: {
          cached_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          error?: string | null
          id?: string
          input_tokens?: number | null
          model?: string
          ok?: boolean
          output_tokens?: number | null
          provider?: string
          task?: Database["public"]["Enums"]["ai_task"]
          user_id?: string
        }
        Relationships: []
      }
      assessment_units: {
        Row: {
          assessment_id: string
          assigned_by: Database["public"]["Enums"]["assigned_by"]
          included: boolean
          unit_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          assigned_by?: Database["public"]["Enums"]["assigned_by"]
          included?: boolean
          unit_id: string
          user_id?: string
        }
        Update: {
          assessment_id?: string
          assigned_by?: Database["public"]["Enums"]["assigned_by"]
          included?: boolean
          unit_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_units_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_units_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          activated: boolean | null
          archived_at: string | null
          at: string
          at_latest: string | null
          contingent: boolean
          created_at: string
          date_tentative: boolean
          entry_min_points: number | null
          eve_reserved: boolean | null
          exam_period_id: string | null
          format: Database["public"]["Enums"]["exam_format"]
          id: string
          kind: Database["public"]["Enums"]["assessment_kind"]
          outcome: string | null
          outcome_snoozed_until: string | null
          pass_min_pct: number | null
          passed: boolean
          points_max: number | null
          points_unit: string
          readiness_before: number | null
          result_annulled: boolean
          result_max: number | null
          result_points: number | null
          retake_of: string | null
          scope_all: boolean
          subject_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activated?: boolean | null
          archived_at?: string | null
          at: string
          at_latest?: string | null
          contingent?: boolean
          created_at?: string
          date_tentative?: boolean
          entry_min_points?: number | null
          eve_reserved?: boolean | null
          exam_period_id?: string | null
          format?: Database["public"]["Enums"]["exam_format"]
          id?: string
          kind?: Database["public"]["Enums"]["assessment_kind"]
          outcome?: string | null
          outcome_snoozed_until?: string | null
          pass_min_pct?: number | null
          passed?: boolean
          points_max?: number | null
          points_unit?: string
          readiness_before?: number | null
          result_annulled?: boolean
          result_max?: number | null
          result_points?: number | null
          retake_of?: string | null
          scope_all?: boolean
          subject_id: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          activated?: boolean | null
          archived_at?: string | null
          at?: string
          at_latest?: string | null
          contingent?: boolean
          created_at?: string
          date_tentative?: boolean
          entry_min_points?: number | null
          eve_reserved?: boolean | null
          exam_period_id?: string | null
          format?: Database["public"]["Enums"]["exam_format"]
          id?: string
          kind?: Database["public"]["Enums"]["assessment_kind"]
          outcome?: string | null
          outcome_snoozed_until?: string | null
          pass_min_pct?: number | null
          passed?: boolean
          points_max?: number | null
          points_unit?: string
          readiness_before?: number | null
          result_annulled?: boolean
          result_max?: number | null
          result_points?: number | null
          retake_of?: string | null
          scope_all?: boolean
          subject_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_exam_period_id_fkey"
            columns: ["exam_period_id"]
            isOneToOne: false
            referencedRelation: "academic_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_retake_of_fkey"
            columns: ["retake_of"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_days: {
        Row: {
          cap_min: number | null
          created_at: string
          id: string
          on_date: string
          slots: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cap_min?: number | null
          created_at?: string
          id?: string
          on_date: string
          slots?: Json | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          cap_min?: number | null
          created_at?: string
          id?: string
          on_date?: string
          slots?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      availability_exceptions: {
        Row: {
          end_min: number | null
          id: string
          is_busy: boolean
          lecture_log_id: string | null
          on_date: string
          start_min: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          end_min?: number | null
          id?: string
          is_busy?: boolean
          lecture_log_id?: string | null
          on_date: string
          start_min?: number | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          end_min?: number | null
          id?: string
          is_busy?: boolean
          lecture_log_id?: string | null
          on_date?: string
          start_min?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_exceptions_lecture_log_id_fkey"
            columns: ["lecture_log_id"]
            isOneToOne: false
            referencedRelation: "lecture_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_rules: {
        Row: {
          end_min: number
          id: string
          over_classes: boolean
          start_min: number
          updated_at: string
          user_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_min: number
          id?: string
          over_classes?: boolean
          start_min: number
          updated_at?: string
          user_id?: string
          weekday: number
        }
        Update: {
          end_min?: number
          id?: string
          over_classes?: boolean
          start_min?: number
          updated_at?: string
          user_id?: string
          weekday?: number
        }
        Relationships: []
      }
      block_skips: {
        Row: {
          block_id: string | null
          created_at: string
          day_load_min: number | null
          days_to_goal: number | null
          demand: number | null
          id: string
          kind: Database["public"]["Enums"]["block_kind"]
          on_date: string
          planned_minutes: number
          reason: string
          skipped_at: string
          start_min: number | null
          subject_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block_id?: string | null
          created_at?: string
          day_load_min?: number | null
          days_to_goal?: number | null
          demand?: number | null
          id?: string
          kind: Database["public"]["Enums"]["block_kind"]
          on_date: string
          planned_minutes: number
          reason: string
          skipped_at: string
          start_min?: number | null
          subject_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          block_id?: string | null
          created_at?: string
          day_load_min?: number | null
          days_to_goal?: number | null
          demand?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["block_kind"]
          on_date?: string
          planned_minutes?: number
          reason?: string
          skipped_at?: string
          start_min?: number | null
          subject_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "block_skips_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "plan_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "block_skips_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_accounts: {
        Row: {
          access_expires_at: string | null
          access_token: string | null
          app_origin: string | null
          created_at: string
          email: string | null
          hoot_calendar_id: string | null
          id: string
          last_error: string | null
          last_pushed_at: string | null
          last_synced_at: string | null
          provider: string
          push_enabled: boolean
          push_lock_until: string | null
          push_requested_at: string | null
          refresh_token: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_expires_at?: string | null
          access_token?: string | null
          app_origin?: string | null
          created_at?: string
          email?: string | null
          hoot_calendar_id?: string | null
          id?: string
          last_error?: string | null
          last_pushed_at?: string | null
          last_synced_at?: string | null
          provider?: string
          push_enabled?: boolean
          push_lock_until?: string | null
          push_requested_at?: string | null
          refresh_token?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          access_expires_at?: string | null
          access_token?: string | null
          app_origin?: string | null
          created_at?: string
          email?: string | null
          hoot_calendar_id?: string | null
          id?: string
          last_error?: string | null
          last_pushed_at?: string | null
          last_synced_at?: string | null
          provider?: string
          push_enabled?: boolean
          push_lock_until?: string | null
          push_requested_at?: string | null
          refresh_token?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      calendar_channels: {
        Row: {
          account_id: string
          channel_id: string
          created_at: string
          expires_at: string
          google_calendar_id: string
          id: string
          resource_id: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          channel_id: string
          created_at?: string
          expires_at: string
          google_calendar_id: string
          id?: string
          resource_id: string
          token: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          account_id?: string
          channel_id?: string
          created_at?: string
          expires_at?: string
          google_calendar_id?: string
          id?: string
          resource_id?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_channels_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "calendar_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_feeds: {
        Row: {
          account_id: string | null
          all_day_busy: boolean
          busy_only: boolean
          color: string | null
          created_at: string
          google_calendar_id: string | null
          id: string
          kind: string
          last_error: string | null
          last_synced_at: string | null
          source: string
          title: string
          updated_at: string
          url: string | null
          url_hint: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          all_day_busy?: boolean
          busy_only?: boolean
          color?: string | null
          created_at?: string
          google_calendar_id?: string | null
          id?: string
          kind: string
          last_error?: string | null
          last_synced_at?: string | null
          source?: string
          title: string
          updated_at?: string
          url?: string | null
          url_hint?: never
          user_id?: string
        }
        Update: {
          account_id?: string | null
          all_day_busy?: boolean
          busy_only?: boolean
          color?: string | null
          created_at?: string
          google_calendar_id?: string | null
          id?: string
          kind?: string
          last_error?: string | null
          last_synced_at?: string | null
          source?: string
          title?: string
          updated_at?: string
          url?: string | null
          url_hint?: never
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_feeds_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "calendar_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_items: {
        Row: {
          all_day: boolean
          color: string | null
          created_at: string
          description: string | null
          ends_at: string
          hash: string
          id: string
          key: string
          kind: string
          ref_id: string
          starts_at: string
          title: string
          updated_at: string
          url_path: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          color?: string | null
          created_at?: string
          description?: string | null
          ends_at: string
          hash: string
          id?: string
          key: string
          kind: string
          ref_id: string
          starts_at: string
          title: string
          updated_at?: string
          url_path?: string | null
          user_id?: string
        }
        Update: {
          all_day?: boolean
          color?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string
          hash?: string
          id?: string
          key?: string
          kind?: string
          ref_id?: string
          starts_at?: string
          title?: string
          updated_at?: string
          url_path?: string | null
          user_id?: string
        }
        Relationships: []
      }
      calendar_links: {
        Row: {
          account_id: string
          created_at: string
          etag: string | null
          google_calendar_id: string
          google_event_id: string
          id: string
          item_key: string | null
          kind: string
          pushed_hash: string | null
          pushed_start: string | null
          ref_id: string | null
          state: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          etag?: string | null
          google_calendar_id: string
          google_event_id: string
          id?: string
          item_key?: string | null
          kind: string
          pushed_hash?: string | null
          pushed_start?: string | null
          ref_id?: string | null
          state?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          etag?: string | null
          google_calendar_id?: string
          google_event_id?: string
          id?: string
          item_key?: string | null
          kind?: string
          pushed_hash?: string | null
          pushed_start?: string | null
          ref_id?: string | null
          state?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_links_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "calendar_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_matches: {
        Row: {
          created_at: string
          decision: string
          feed_id: string
          id: string
          kind: string
          match_key: string
          seen_start: string | null
          target_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          feed_id: string
          id?: string
          kind: string
          match_key: string
          seen_start?: string | null
          target_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          decision?: string
          feed_id?: string
          id?: string
          kind?: string
          match_key?: string
          seen_start?: string | null
          target_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_matches_feed_id_fkey"
            columns: ["feed_id"]
            isOneToOne: false
            referencedRelation: "calendar_feeds"
            referencedColumns: ["id"]
          },
        ]
      }
      card_embeddings: {
        Row: {
          card_id: string
          embedding: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          embedding: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          card_id?: string
          embedding?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_embeddings_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: true
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
        ]
      }
      cards: {
        Row: {
          back: string
          created_at: string
          front: string
          fsrs_difficulty: number | null
          fsrs_lapses: number
          fsrs_reps: number
          fsrs_stability: number | null
          fsrs_state: number | null
          id: string
          last_review_at: string | null
          next_review_on: string | null
          origin: Database["public"]["Enums"]["assigned_by"]
          review_streak: number
          unit_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          back: string
          created_at?: string
          front: string
          fsrs_difficulty?: number | null
          fsrs_lapses?: number
          fsrs_reps?: number
          fsrs_stability?: number | null
          fsrs_state?: number | null
          id?: string
          last_review_at?: string | null
          next_review_on?: string | null
          origin?: Database["public"]["Enums"]["assigned_by"]
          review_streak?: number
          unit_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          back?: string
          created_at?: string
          front?: string
          fsrs_difficulty?: number | null
          fsrs_lapses?: number
          fsrs_reps?: number
          fsrs_stability?: number | null
          fsrs_state?: number | null
          id?: string
          last_review_at?: string | null
          next_review_on?: string | null
          origin?: Database["public"]["Enums"]["assigned_by"]
          review_streak?: number
          unit_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cards_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      day_energy: {
        Row: {
          created_at: string
          energy: string
          id: string
          on_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          energy: string
          id?: string
          on_date: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          energy?: string
          id?: string
          on_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      deadlines: {
        Row: {
          created_at: string
          done: boolean
          done_minutes: number
          due_at: string
          est_minutes: number | null
          id: string
          kind: Database["public"]["Enums"]["deadline_kind"]
          notes: string | null
          pass_min_pct: number | null
          points_max: number | null
          points_unit: string
          result_max: number | null
          result_points: number | null
          subject_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          done_minutes?: number
          due_at: string
          est_minutes?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["deadline_kind"]
          notes?: string | null
          pass_min_pct?: number | null
          points_max?: number | null
          points_unit?: string
          result_max?: number | null
          result_points?: number | null
          subject_id?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          done?: boolean
          done_minutes?: number
          due_at?: string
          est_minutes?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["deadline_kind"]
          notes?: string | null
          pass_min_pct?: number | null
          points_max?: number | null
          points_unit?: string
          result_max?: number | null
          result_points?: number | null
          subject_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deadlines_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      document_chunks: {
        Row: {
          content: string
          created_at: string
          document_id: string
          embedding: string | null
          id: string
          page: number | null
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          document_id: string
          embedding?: string | null
          id?: string
          page?: number | null
          position: number
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          document_id?: string
          embedding?: string | null
          id?: string
          page?: number | null
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          id: string
          kind: string
          media_type: string | null
          pages: number | null
          storage_path: string | null
          subject_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          media_type?: string | null
          pages?: number | null
          storage_path?: string | null
          subject_id?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          media_type?: string | null
          pages?: number | null
          storage_path?: string | null
          subject_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      external_events: {
        Row: {
          all_day: boolean
          category: string | null
          deadline_id: string | null
          ends_at: string
          feed_id: string
          id: string
          ignored: boolean
          kind: string | null
          kind_by: string | null
          location: string | null
          starts_at: string
          title: string | null
          uid: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          all_day?: boolean
          category?: string | null
          deadline_id?: string | null
          ends_at: string
          feed_id: string
          id?: string
          ignored?: boolean
          kind?: string | null
          kind_by?: string | null
          location?: string | null
          starts_at: string
          title?: string | null
          uid: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          all_day?: boolean
          category?: string | null
          deadline_id?: string | null
          ends_at?: string
          feed_id?: string
          id?: string
          ignored?: boolean
          kind?: string | null
          kind_by?: string | null
          location?: string | null
          starts_at?: string
          title?: string | null
          uid?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_events_deadline_id_fkey"
            columns: ["deadline_id"]
            isOneToOne: false
            referencedRelation: "deadlines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_events_feed_id_fkey"
            columns: ["feed_id"]
            isOneToOne: false
            referencedRelation: "calendar_feeds"
            referencedColumns: ["id"]
          },
        ]
      }
      lecture_logs: {
        Row: {
          cancelled: boolean
          created_at: string
          id: string
          note: string | null
          on_date: string
          source_id: string | null
          subject_id: string
          timetable_entry_id: string | null
          up_to_unit_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancelled?: boolean
          created_at?: string
          id?: string
          note?: string | null
          on_date: string
          source_id?: string | null
          subject_id: string
          timetable_entry_id?: string | null
          up_to_unit_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          cancelled?: boolean
          created_at?: string
          id?: string
          note?: string | null
          on_date?: string
          source_id?: string | null
          subject_id?: string
          timetable_entry_id?: string | null
          up_to_unit_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lecture_logs_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lecture_logs_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lecture_logs_timetable_entry_id_fkey"
            columns: ["timetable_entry_id"]
            isOneToOne: false
            referencedRelation: "timetable_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lecture_logs_up_to_unit_id_fkey"
            columns: ["up_to_unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      owl_conversations: {
        Row: {
          cache_expires_at: string | null
          cache_key: string | null
          cache_name: string | null
          created_at: string
          id: string
          last_message_at: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cache_expires_at?: string | null
          cache_key?: string | null
          cache_name?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          cache_expires_at?: string | null
          cache_key?: string | null
          cache_name?: string | null
          created_at?: string
          id?: string
          last_message_at?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      owl_messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          payload: NonNullable<Json>
          role: string
          type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          payload: NonNullable<Json>
          role: string
          type: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          role?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owl_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "owl_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_block_units: {
        Row: {
          block_id: string
          page_from: number | null
          page_to: number | null
          planned_minutes: number
          unit_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          block_id: string
          page_from?: number | null
          page_to?: number | null
          planned_minutes: number
          unit_id: string
          user_id?: string
        }
        Update: {
          block_id?: string
          page_from?: number | null
          page_to?: number | null
          planned_minutes?: number
          unit_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_block_units_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "plan_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_block_units_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_blocks: {
        Row: {
          assessment_id: string | null
          created_at: string
          day_load_min: number | null
          days_to_goal: number | null
          deadline_id: string | null
          demand: number | null
          id: string
          import_id: string | null
          import_label: string | null
          kind: Database["public"]["Enums"]["block_kind"]
          on_date: string
          origin: Database["public"]["Enums"]["assigned_by"]
          plan_run_id: string | null
          plan_start_min: number | null
          planned_minutes: number
          planned_start: string | null
          reason: string | null
          skip_requested_at: string | null
          start_min: number | null
          status: Database["public"]["Enums"]["block_status"]
          subject_id: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id?: string | null
          created_at?: string
          day_load_min?: number | null
          days_to_goal?: number | null
          deadline_id?: string | null
          demand?: number | null
          id?: string
          import_id?: string | null
          import_label?: string | null
          kind?: Database["public"]["Enums"]["block_kind"]
          on_date: string
          origin?: Database["public"]["Enums"]["assigned_by"]
          plan_run_id?: string | null
          plan_start_min?: number | null
          planned_minutes: number
          planned_start?: string | null
          reason?: string | null
          skip_requested_at?: string | null
          start_min?: number | null
          status?: Database["public"]["Enums"]["block_status"]
          subject_id: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          assessment_id?: string | null
          created_at?: string
          day_load_min?: number | null
          days_to_goal?: number | null
          deadline_id?: string | null
          demand?: number | null
          id?: string
          import_id?: string | null
          import_label?: string | null
          kind?: Database["public"]["Enums"]["block_kind"]
          on_date?: string
          origin?: Database["public"]["Enums"]["assigned_by"]
          plan_run_id?: string | null
          plan_start_min?: number | null
          planned_minutes?: number
          planned_start?: string | null
          reason?: string | null
          skip_requested_at?: string | null
          start_min?: number | null
          status?: Database["public"]["Enums"]["block_status"]
          subject_id?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_blocks_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_blocks_deadline_id_fkey"
            columns: ["deadline_id"]
            isOneToOne: false
            referencedRelation: "deadlines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_blocks_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "plan_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_blocks_plan_run_id_fkey"
            columns: ["plan_run_id"]
            isOneToOne: false
            referencedRelation: "plan_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_blocks_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_imports: {
        Row: {
          created_at: string
          day_minutes: number
          id: string
          origin: string
          pace: NonNullable<Json>
          starts_on: string | null
          subject_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_minutes: number
          id: string
          origin: string
          pace?: NonNullable<Json>
          starts_on?: string | null
          subject_id: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          day_minutes?: number
          id?: string
          origin?: string
          pace?: NonNullable<Json>
          starts_on?: string | null
          subject_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_imports_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_runs: {
        Row: {
          created_at: string
          deficit: Json | null
          id: string
          input_hash: string
          today_slots: string | null
          user_id: string
          with_times: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deficit?: Json | null
          id?: string
          input_hash: string
          today_slots?: string | null
          user_id?: string
          with_times?: boolean
        }
        Update: {
          created_at?: string
          deficit?: Json | null
          id?: string
          input_hash?: string
          today_slots?: string | null
          user_id?: string
          with_times?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          academic_search: Json | null
          buffer_days: number
          created_at: string
          daily_cap_min: number[]
          day_start_min: number
          default_preset: string
          display_name: string | null
          exam_eve_end_min: number
          fsrs_params: Json | null
          gender: string | null
          grade_scale: Json | null
          ics_token: string | null
          id: string
          institution: string | null
          lecture_pace_days: number
          locale: string
          max_subjects_per_day: number
          min_block_minutes: number
          name_confirmed_at: string | null
          notify_break_end: boolean
          notify_first_block: boolean
          onboarded_at: string | null
          onboarding_step: number
          points_total: number
          preferred_slots: string[]
          recap_after_lecture: boolean
          reminder_offsets_min: number[]
          review_cap_pct: number
          session_presets: NonNullable<Json>
          sleep_min: number[] | null
          study_program: string | null
          theme: string
          timer_mode: string
          timezone: string
          updated_at: string
          wake_min: number[] | null
          year_of_study: number | null
        }
        ComputedFields: never
        Insert: {
          academic_search?: Json | null
          buffer_days?: number
          created_at?: string
          daily_cap_min?: number[]
          day_start_min?: number
          default_preset?: string
          display_name?: string | null
          exam_eve_end_min?: number
          fsrs_params?: Json | null
          gender?: string | null
          grade_scale?: Json | null
          ics_token?: string | null
          id: string
          institution?: string | null
          lecture_pace_days?: number
          locale?: string
          max_subjects_per_day?: number
          min_block_minutes?: number
          name_confirmed_at?: string | null
          notify_break_end?: boolean
          notify_first_block?: boolean
          onboarded_at?: string | null
          onboarding_step?: number
          points_total?: number
          preferred_slots?: string[]
          recap_after_lecture?: boolean
          reminder_offsets_min?: number[]
          review_cap_pct?: number
          session_presets?: NonNullable<Json>
          sleep_min?: number[] | null
          study_program?: string | null
          theme?: string
          timer_mode?: string
          timezone?: string
          updated_at?: string
          wake_min?: number[] | null
          year_of_study?: number | null
        }
        Update: {
          academic_search?: Json | null
          buffer_days?: number
          created_at?: string
          daily_cap_min?: number[]
          day_start_min?: number
          default_preset?: string
          display_name?: string | null
          exam_eve_end_min?: number
          fsrs_params?: Json | null
          gender?: string | null
          grade_scale?: Json | null
          ics_token?: string | null
          id?: string
          institution?: string | null
          lecture_pace_days?: number
          locale?: string
          max_subjects_per_day?: number
          min_block_minutes?: number
          name_confirmed_at?: string | null
          notify_break_end?: boolean
          notify_first_block?: boolean
          onboarded_at?: string | null
          onboarding_step?: number
          points_total?: number
          preferred_slots?: string[]
          recap_after_lecture?: boolean
          reminder_offsets_min?: number[]
          review_cap_pct?: number
          session_presets?: NonNullable<Json>
          sleep_min?: number[] | null
          study_program?: string | null
          theme?: string
          timer_mode?: string
          timezone?: string
          updated_at?: string
          wake_min?: number[] | null
          year_of_study?: number | null
        }
        Relationships: []
      }
      progress_feedback: {
        Row: {
          candidate_id: string | null
          created_at: string
          id: string
          insight_id: string | null
          payload: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          candidate_id?: string | null
          created_at?: string
          id: string
          insight_id?: string | null
          payload?: NonNullable<Json>
          status: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          candidate_id?: string | null
          created_at?: string
          id?: string
          insight_id?: string | null
          payload?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_jobs: {
        Row: {
          action_token_hash: string | null
          action_used_at: string | null
          actions: Json | null
          block_id: string | null
          body: string
          created_at: string
          id: string
          kind: string
          ref: string
          send_at: string
          sent_at: string | null
          title: string
          updated_at: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_token_hash?: string | null
          action_used_at?: string | null
          actions?: Json | null
          block_id?: string | null
          body: string
          created_at?: string
          id?: string
          kind: string
          ref: string
          send_at: string
          sent_at?: string | null
          title: string
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Update: {
          action_token_hash?: string | null
          action_used_at?: string | null
          actions?: Json | null
          block_id?: string | null
          body?: string
          created_at?: string
          id?: string
          kind?: string
          ref?: string
          send_at?: string
          sent_at?: string | null
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_jobs_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "plan_blocks"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      question_links: {
        Row: {
          assigned_by: Database["public"]["Enums"]["assigned_by"]
          created_at: string
          linked: boolean
          question_id: string
          unit_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: Database["public"]["Enums"]["assigned_by"]
          created_at?: string
          linked?: boolean
          question_id: string
          unit_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          assigned_by?: Database["public"]["Enums"]["assigned_by"]
          created_at?: string
          linked?: boolean
          question_id?: string
          unit_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_links_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_links_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      review_logs: {
        Row: {
          card_id: string | null
          difficulty_before: number | null
          elapsed_days: number | null
          id: string
          interval_after: number | null
          interval_before: number | null
          rating: number | null
          recall: number
          retrievability_before: number | null
          reviewed_at: string
          source: Database["public"]["Enums"]["recall_source"]
          stability_after: number | null
          stability_before: number | null
          state_before: number | null
          unit_id: string
          user_id: string
          was_scheduled: boolean
        }
        ComputedFields: never
        Insert: {
          card_id?: string | null
          difficulty_before?: number | null
          elapsed_days?: number | null
          id?: string
          interval_after?: number | null
          interval_before?: number | null
          rating?: number | null
          recall: number
          retrievability_before?: number | null
          reviewed_at?: string
          source: Database["public"]["Enums"]["recall_source"]
          stability_after?: number | null
          stability_before?: number | null
          state_before?: number | null
          unit_id: string
          user_id?: string
          was_scheduled?: boolean
        }
        Update: {
          card_id?: string | null
          difficulty_before?: number | null
          elapsed_days?: number | null
          id?: string
          interval_after?: number | null
          interval_before?: number | null
          rating?: number | null
          recall?: number
          retrievability_before?: number | null
          reviewed_at?: string
          source?: Database["public"]["Enums"]["recall_source"]
          stability_after?: number | null
          stability_before?: number | null
          state_before?: number | null
          unit_id?: string
          user_id?: string
          was_scheduled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "review_logs_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_logs_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      session_units: {
        Row: {
          amount_done: number | null
          difficulty: number | null
          level_after: number | null
          level_before: number | null
          minutes: number
          recall_skipped: boolean
          session_id: string
          summary_words: number | null
          unit_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_done?: number | null
          difficulty?: number | null
          level_after?: number | null
          level_before?: number | null
          minutes: number
          recall_skipped?: boolean
          session_id: string
          summary_words?: number | null
          unit_id: string
          user_id?: string
        }
        Update: {
          amount_done?: number | null
          difficulty?: number | null
          level_after?: number | null
          level_before?: number | null
          minutes?: number
          recall_skipped?: boolean
          session_id?: string
          summary_words?: number | null
          unit_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_units_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "study_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_units_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      source_chunk_embeddings: {
        Row: {
          chunk_id: string
          embedding: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chunk_id: string
          embedding: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          chunk_id?: string
          embedding?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_chunk_embeddings_chunk_id_fkey"
            columns: ["chunk_id"]
            isOneToOne: true
            referencedRelation: "source_chunks"
            referencedColumns: ["id"]
          },
        ]
      }
      source_chunks: {
        Row: {
          content: string
          created_at: string
          id: string
          page: number
          position: number
          source_id: string
          unit_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id: string
          page: number
          position: number
          source_id: string
          unit_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          page?: number
          position?: number
          source_id?: string
          unit_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_chunks_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "source_chunks_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      source_mode_rates: {
        Row: {
          min_per_unit: number
          mode: Database["public"]["Enums"]["study_mode"]
          samples: number
          source_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          min_per_unit: number
          mode: Database["public"]["Enums"]["study_mode"]
          samples?: number
          source_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          min_per_unit?: number
          mode?: Database["public"]["Enums"]["study_mode"]
          samples?: number
          source_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "source_mode_rates_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      sources: {
        Row: {
          archived_at: string | null
          author: string | null
          base_min_per_unit: number
          created_at: string
          drive_file_id: string | null
          due_on: string | null
          external_url: string | null
          file_name: string | null
          id: string
          import_id: string | null
          import_order: number | null
          is_rough: boolean
          kind: Database["public"]["Enums"]["source_kind"]
          learned_min_per_unit: number | null
          learned_samples: number
          measure: string
          measured_sessions: number
          subject_id: string
          text_pages: number | null
          text_read_at: string | null
          title: string
          updated_at: string
          user_id: string
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          author?: string | null
          base_min_per_unit: number
          created_at?: string
          drive_file_id?: string | null
          due_on?: string | null
          external_url?: string | null
          file_name?: string | null
          id?: string
          import_id?: string | null
          import_order?: number | null
          is_rough?: boolean
          kind: Database["public"]["Enums"]["source_kind"]
          learned_min_per_unit?: number | null
          learned_samples?: number
          measure?: string
          measured_sessions?: number
          subject_id: string
          text_pages?: number | null
          text_read_at?: string | null
          title: string
          updated_at?: string
          user_id?: string
          weight?: number | null
        }
        Update: {
          archived_at?: string | null
          author?: string | null
          base_min_per_unit?: number
          created_at?: string
          drive_file_id?: string | null
          due_on?: string | null
          external_url?: string | null
          file_name?: string | null
          id?: string
          import_id?: string | null
          import_order?: number | null
          is_rough?: boolean
          kind?: Database["public"]["Enums"]["source_kind"]
          learned_min_per_unit?: number | null
          learned_samples?: number
          measure?: string
          measured_sessions?: number
          subject_id?: string
          text_pages?: number | null
          text_read_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sources_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "plan_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sources_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      study_segments: {
        Row: {
          ended_at: string | null
          id: string
          kind: string
          session_id: string
          started_at: string
          unit_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ended_at?: string | null
          id?: string
          kind?: string
          session_id: string
          started_at: string
          unit_id?: string | null
          user_id?: string
        }
        Update: {
          ended_at?: string | null
          id?: string
          kind?: string
          session_id?: string
          started_at?: string
          unit_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_segments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "study_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_segments_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      study_sessions: {
        Row: {
          app_away_sec: number
          app_leaves: number
          block_id: string | null
          break_ends_at: string | null
          created_at: string
          distractions: number
          ended_at: string | null
          focus: number | null
          focus_reasons: string[] | null
          id: string
          mode: Database["public"]["Enums"]["study_mode"] | null
          origin: string
          planned_minutes: number | null
          reflection: string | null
          started_at: string
          subject_id: string
          timer_mode: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_away_sec?: number
          app_leaves?: number
          block_id?: string | null
          break_ends_at?: string | null
          created_at?: string
          distractions?: number
          ended_at?: string | null
          focus?: number | null
          focus_reasons?: string[] | null
          id?: string
          mode?: Database["public"]["Enums"]["study_mode"] | null
          origin?: string
          planned_minutes?: number | null
          reflection?: string | null
          started_at: string
          subject_id: string
          timer_mode?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          app_away_sec?: number
          app_leaves?: number
          block_id?: string | null
          break_ends_at?: string | null
          created_at?: string
          distractions?: number
          ended_at?: string | null
          focus?: number | null
          focus_reasons?: string[] | null
          id?: string
          mode?: Database["public"]["Enums"]["study_mode"] | null
          origin?: string
          planned_minutes?: number | null
          reflection?: string | null
          started_at?: string
          subject_id?: string
          timer_mode?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "plan_blocks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          academic_year_id: string | null
          archived: boolean
          campaign_start_on: string | null
          color: string | null
          created_at: string
          custom_scale: boolean
          grade_scale: Json | null
          id: string
          name: string
          points_total: number
          priority: number
          priority_boost_until: string | null
          semester_no: number | null
          study_mode: string
          syllabus_literature: Json | null
          target_grade: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year_id?: string | null
          archived?: boolean
          campaign_start_on?: string | null
          color?: string | null
          created_at?: string
          custom_scale?: boolean
          grade_scale?: Json | null
          id?: string
          name: string
          points_total?: number
          priority?: number
          priority_boost_until?: string | null
          semester_no?: number | null
          study_mode?: string
          syllabus_literature?: Json | null
          target_grade?: number | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          academic_year_id?: string | null
          archived?: boolean
          campaign_start_on?: string | null
          color?: string | null
          created_at?: string
          custom_scale?: boolean
          grade_scale?: Json | null
          id?: string
          name?: string
          points_total?: number
          priority?: number
          priority_boost_until?: string | null
          semester_no?: number | null
          study_mode?: string
          syllabus_literature?: Json | null
          target_grade?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subjects_academic_year_id_fkey"
            columns: ["academic_year_id"]
            isOneToOne: false
            referencedRelation: "academic_years"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable_entries: {
        Row: {
          end_min: number
          id: string
          kind: Database["public"]["Enums"]["class_kind"]
          location: string | null
          note: string | null
          period_id: string | null
          start_min: number
          subject_id: string | null
          updated_at: string
          user_id: string
          valid_from: string
          valid_to: string
          week_parity: string | null
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_min: number
          id?: string
          kind: Database["public"]["Enums"]["class_kind"]
          location?: string | null
          note?: string | null
          period_id?: string | null
          start_min: number
          subject_id?: string | null
          updated_at?: string
          user_id?: string
          valid_from: string
          valid_to: string
          week_parity?: string | null
          weekday: number
        }
        Update: {
          end_min?: number
          id?: string
          kind?: Database["public"]["Enums"]["class_kind"]
          location?: string | null
          note?: string | null
          period_id?: string | null
          start_min?: number
          subject_id?: string | null
          updated_at?: string
          user_id?: string
          valid_from?: string
          valid_to?: string
          week_parity?: string | null
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "timetable_entries_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "academic_periods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_entries_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      toc_searches: {
        Row: {
          created_at: string
          id: string
          key: string
          result: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          result: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          result?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      topic_embeddings: {
        Row: {
          embedding: string
          topic_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          embedding: string
          topic_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          embedding?: string
          topic_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_embeddings_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: true
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          id: string
          name: string
          subject_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          subject_id: string
          user_id?: string
        }
        Update: {
          id?: string
          name?: string
          subject_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topics_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_embeddings: {
        Row: {
          embedding: string
          unit_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          embedding: string
          unit_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          embedding?: string
          unit_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_embeddings_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: true
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_summaries: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          id: string
          scope: string
          text_hash: string
          unit_id: string
          updated_at: string
          user_id: string
          words: number
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          id?: string
          scope: string
          text_hash: string
          unit_id: string
          updated_at?: string
          user_id?: string
          words: number
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          scope?: string
          text_hash?: string
          unit_id?: string
          updated_at?: string
          user_id?: string
          words?: number
        }
        Relationships: [
          {
            foreignKeyName: "unit_summaries_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_topics: {
        Row: {
          assigned_by: Database["public"]["Enums"]["assigned_by"]
          topic_id: string
          unit_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: Database["public"]["Enums"]["assigned_by"]
          topic_id: string
          unit_id: string
          user_id?: string
        }
        Update: {
          assigned_by?: Database["public"]["Enums"]["assigned_by"]
          topic_id?: string
          unit_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_topics_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_topics_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          ai_difficulty: number | null
          amount: number
          answer: string | null
          answer_origin: Database["public"]["Enums"]["assigned_by"] | null
          archived_at: string | null
          completed_at: string | null
          confidence: number | null
          created_at: string
          due_on: string | null
          est_by: Database["public"]["Enums"]["assigned_by"] | null
          est_minutes: number | null
          fsrs_difficulty: number | null
          fsrs_lapses: number
          fsrs_reps: number
          fsrs_stability: number | null
          fsrs_state: number | null
          id: string
          kind: Database["public"]["Enums"]["unit_kind"]
          label: string | null
          last_review_at: string | null
          level: number
          level_source: string | null
          next_review_on: string | null
          notes: string | null
          page_end: number | null
          page_start: number | null
          parent_id: string | null
          position: number
          read_amount: number | null
          read_via: string | null
          review_streak: number
          source_id: string
          title: string
          updated_at: string
          use_summary: boolean
          user_difficulty: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_difficulty?: number | null
          amount?: number
          answer?: string | null
          answer_origin?: Database["public"]["Enums"]["assigned_by"] | null
          archived_at?: string | null
          completed_at?: string | null
          confidence?: number | null
          created_at?: string
          due_on?: string | null
          est_by?: Database["public"]["Enums"]["assigned_by"] | null
          est_minutes?: number | null
          fsrs_difficulty?: number | null
          fsrs_lapses?: number
          fsrs_reps?: number
          fsrs_stability?: number | null
          fsrs_state?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["unit_kind"]
          label?: string | null
          last_review_at?: string | null
          level?: number
          level_source?: string | null
          next_review_on?: string | null
          notes?: string | null
          page_end?: number | null
          page_start?: number | null
          parent_id?: string | null
          position: number
          read_amount?: number | null
          read_via?: string | null
          review_streak?: number
          source_id: string
          title: string
          updated_at?: string
          use_summary?: boolean
          user_difficulty?: number | null
          user_id?: string
        }
        Update: {
          ai_difficulty?: number | null
          amount?: number
          answer?: string | null
          answer_origin?: Database["public"]["Enums"]["assigned_by"] | null
          archived_at?: string | null
          completed_at?: string | null
          confidence?: number | null
          created_at?: string
          due_on?: string | null
          est_by?: Database["public"]["Enums"]["assigned_by"] | null
          est_minutes?: number | null
          fsrs_difficulty?: number | null
          fsrs_lapses?: number
          fsrs_reps?: number
          fsrs_stability?: number | null
          fsrs_state?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["unit_kind"]
          label?: string | null
          last_review_at?: string | null
          level?: number
          level_source?: string | null
          next_review_on?: string | null
          notes?: string | null
          page_end?: number | null
          page_start?: number | null
          parent_id?: string | null
          position?: number
          read_amount?: number | null
          read_via?: string | null
          review_streak?: number
          source_id?: string
          title?: string
          updated_at?: string
          use_summary?: boolean
          user_difficulty?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "units_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "units_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      keepalive: { Args: Record<PropertyKey, never>; Returns: string }
      match_document_chunks: {
        Args: { match_count?: number; query_embedding: string }
        Returns: {
          content: string
          document_id: string
          id: string
          page: number
          similarity: number
          title: string
        }[]
      }
      match_notes: {
        Args: { match_count?: number; query_embedding: string }
        Returns: {
          id: string
          kind: string
          similarity: number
          unit_id: string
        }[]
      }
      match_source_chunks: {
        Args: {
          match_count?: number
          query_embedding: string
          unit_ids: string[]
        }
        Returns: {
          content: string
          id: string
          page: number
          similarity: number
          unit_id: string
        }[]
      }
      progress_statistics: {
        Args: { p_from: string; p_rates?: Json; p_to: string }
        Returns: Json
      }
      question_candidates: {
        Args: { match_count?: number; question_ids: string[] }
        Returns: {
          question_id: string
          similarity: number
          unit_id: string
        }[]
      }
      replace_plan: {
        Args: {
          p_blocks: Json
          p_deficit: Json
          p_from: string
          p_input_hash: string
          p_run_id: string
          p_today: string
          p_units: Json
        }
        Returns: undefined
      }
      unembedded: {
        Args: { max_rows?: number }
        Returns: {
          id: string
          kind: string
        }[]
      }
    }
    Enums: {
      ai_task:
        | "parse_toc"
        | "parse_questions"
        | "parse_timetable"
        | "recall_questions"
        | "propose_answer"
        | "quiz"
        | "strategist"
        | "parse_academic_calendar"
        | "parse_exam_schedule"
        | "parse_document"
        | "answer"
        | "link_questions"
        | "parse_syllabus"
        | "find_academic_info"
        | "classify_events"
        | "parse_study_program"
        | "find_toc"
        | "fetch_document"
        | "unit_summary"
        | "material_cards"
        | "tutor"
      assessment_kind: "partial" | "final" | "integral" | "makeup" | "other"
      assigned_by: "ai" | "user"
      block_kind: "learn" | "review" | "questions" | "recap" | "deadline"
      block_status: "planned" | "in_progress" | "done" | "missed" | "skipped"
      class_kind: "lecture" | "exercise" | "lab" | "other"
      deadline_kind: "assignment" | "custom"
      exam_format: "written" | "oral" | "combined" | "project" | "other"
      recall_source:
        | "exam_question"
        | "notes"
        | "outline"
        | "blurt"
        | "card"
        | "page_photo"
        | "general"
        | "source_text"
      source_kind: "book" | "script" | "questions" | "slides" | "other"
      study_mode: "reading" | "problems" | "review" | "questions"
      unit_kind: "chapter" | "question"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      ai_task: [
        "parse_toc",
        "parse_questions",
        "parse_timetable",
        "recall_questions",
        "propose_answer",
        "quiz",
        "strategist",
        "parse_academic_calendar",
        "parse_exam_schedule",
        "parse_document",
        "answer",
        "link_questions",
        "parse_syllabus",
        "find_academic_info",
        "classify_events",
        "parse_study_program",
        "find_toc",
        "fetch_document",
        "unit_summary",
        "material_cards",
        "tutor",
      ],
      assessment_kind: ["partial", "final", "integral", "makeup", "other"],
      assigned_by: ["ai", "user"],
      block_kind: ["learn", "review", "questions", "recap", "deadline"],
      block_status: ["planned", "in_progress", "done", "missed", "skipped"],
      class_kind: ["lecture", "exercise", "lab", "other"],
      deadline_kind: ["assignment", "custom"],
      exam_format: ["written", "oral", "combined", "project", "other"],
      recall_source: [
        "exam_question",
        "notes",
        "outline",
        "blurt",
        "card",
        "page_photo",
        "general",
        "source_text",
      ],
      source_kind: ["book", "script", "questions", "slides", "other"],
      study_mode: ["reading", "problems", "review", "questions"],
      unit_kind: ["chapter", "question"],
    },
  },
} as const
