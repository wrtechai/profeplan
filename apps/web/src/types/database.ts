export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      assessments: {
        Row: {
          id: string
          user_id: string
          student_id: string
          class_id: string
          subject: string
          assessment_data: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          student_id: string
          class_id: string
          subject: string
          assessment_data: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          student_id?: string
          class_id?: string
          subject?: string
          assessment_data?: Json
          created_at?: string
          updated_at?: string
        }
      }
      classes: {
        Row: {
          id: string
          user_id: string
          school_id: string | null
          name: string
          subject: string
          student_count: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          school_id?: string | null
          name: string
          subject: string
          student_count?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          school_id?: string | null
          name?: string
          subject?: string
          student_count?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      lessons: {
        Row: {
          id: string
          user_id: string
          class_id: string | null
          topic: string
          content: string
          canva_json: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          class_id?: string | null
          topic: string
          content: string
          canva_json?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          class_id?: string | null
          topic?: string
          content?: string
          canva_json?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      pdi_documents: {
        Row: {
          id: string
          student_id: string
          year: number
          status: string | null
          content_data: Json | null
          final_report: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          year?: number
          status?: string | null
          content_data?: Json | null
          final_report?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          year?: number
          status?: string | null
          content_data?: Json | null
          final_report?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string
          name: string | null
          phone: string | null
          credits: number
          tier: string
          school_id: string | null
          school_name: string | null
          inep_code: string | null
          active_school_id: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name?: string | null
          phone?: string | null
          credits?: number
          tier?: string
          school_id?: string | null
          school_name?: string | null
          inep_code?: string | null
          active_school_id?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          phone?: string | null
          credits?: number
          tier?: string
          school_id?: string | null
          school_name?: string | null
          inep_code?: string | null
          active_school_id?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
      }
      schools: {
        Row: {
          id: string
          name: string
          inep_code: string | null
          city: string | null
          sre: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          inep_code?: string | null
          city?: string | null
          sre?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          inep_code?: string | null
          city?: string | null
          sre?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      students: {
        Row: {
          id: string
          class_id: string
          name: string
          student_code: string | null
          call_number: number | null
          observations: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          name: string
          student_code?: string | null
          call_number?: number | null
          observations?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          class_id?: string
          name?: string
          student_code?: string | null
          call_number?: number | null
          observations?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      teacher_school_links: {
        Row: {
          id: string
          teacher_id: string
          school_id: string
          school_name: string
          school_inep: string | null
          role: 'teacher' | 'coordinator' | 'principal'
          disciplines: string[]
          started_at: string
          ended_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          teacher_id: string
          school_id: string
          school_name: string
          school_inep?: string | null
          role?: 'teacher' | 'coordinator' | 'principal'
          disciplines?: string[]
          started_at?: string
          ended_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          teacher_id?: string
          school_id?: string
          school_name?: string
          school_inep?: string | null
          role?: 'teacher' | 'coordinator' | 'principal'
          disciplines?: string[]
          started_at?: string
          ended_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      term_plans: {
        Row: {
          id: string
          user_id: string
          title: string
          period: string
          regime: string
          subject: string
          year: number
          plan_data: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          period: string
          regime: string
          subject: string
          year: number
          plan_data: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          period?: string
          regime?: string
          subject?: string
          year?: number
          plan_data?: Json
          created_at?: string
          updated_at?: string
        }
      }
      user_feedback_preferences: {
        Row: {
          id: string
          user_id: string
          feedback_enabled: boolean
          feedback_types: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          feedback_enabled?: boolean
          feedback_types?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          feedback_enabled?: boolean
          feedback_types?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      generated_contents: {
        Row: {
          id: string
          user_id: string
          type: string | null
          title: string | null
          content: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type?: string | null
          title?: string | null
          content?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string | null
          title?: string | null
          content?: string | null
          metadata?: Json | null
          created_at?: string
        }
      }
      pdi_records: {
        Row: {
          id: string
          student_id: string | null
          school_id: string | null
          teacher_id: string | null
          type: string | null
          pdi_block: string | null
          title: string | null
          content: Json | null
          date: string | null
          created_at: string
        }
        Insert: {
          id?: string
          student_id?: string | null
          school_id?: string | null
          teacher_id?: string | null
          type?: string | null
          pdi_block?: string | null
          title?: string | null
          content?: Json | null
          date?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string | null
          school_id?: string | null
          teacher_id?: string | null
          type?: string | null
          pdi_block?: string | null
          title?: string | null
          content?: Json | null
          date?: string | null
          created_at?: string
        }
      }
      pdi_teacher_entries: {
        Row: {
          id: string
          pdi_document_id: string
          teacher_id: string
          bimester: number
          subject: string
          autonomy_level: string | null
          observations: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          pdi_document_id: string
          teacher_id: string
          bimester: number
          subject: string
          autonomy_level?: string | null
          observations?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          pdi_document_id?: string
          teacher_id?: string
          bimester?: number
          subject?: string
          autonomy_level?: string | null
          observations?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      school_students: {
        Row: {
          id: string
          school_id: string
          name: string
          student_code: string | null
          birth_date: string | null
          pdi_data: Json | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          school_id: string
          name: string
          student_code?: string | null
          birth_date?: string | null
          pdi_data?: Json | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          school_id?: string
          name?: string
          student_code?: string | null
          birth_date?: string | null
          pdi_data?: Json | null
          created_at?: string
          created_by?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Derived types from Database interface
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type School = Database['public']['Tables']['schools']['Row'];
export type Class = Database['public']['Tables']['classes']['Row'];
export type Student = Database['public']['Tables']['students']['Row'];
export type Lesson = Database['public']['Tables']['lessons']['Row'];
export type Assessment = Database['public']['Tables']['assessments']['Row'];
export type PdiDocument = Database['public']['Tables']['pdi_documents']['Row'];
export type TermPlan = Database['public']['Tables']['term_plans']['Row'];
export type TeacherSchoolLink = Database['public']['Tables']['teacher_school_links']['Row'];
export type UserFeedbackPreferences = Database['public']['Tables']['user_feedback_preferences']['Row'];
export type GeneratedContent = Database['public']['Tables']['generated_contents']['Row'];
export type PdiRecord = Database['public']['Tables']['pdi_records']['Row'];
export type PdiTeacherEntry = Database['public']['Tables']['pdi_teacher_entries']['Row'];
export type SchoolStudent = Database['public']['Tables']['school_students']['Row'];

// Additional types that need to be defined separately
export type UserSession = {
  id: string;
  email: string;
  role: UserRole;
  accessLevel: AccessLevel;
  isLoggedIn: boolean;
  isEmailConfirmed?: boolean;
};

export type SchoolStats = {
  totalStudents: number;
  totalClasses: number;
  totalTeachers: number;
  schoolName?: string;
};

export type Question = {
  id: string;
  text: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  options?: string[];
  correctAnswer?: string | boolean;
};

export type PdiBlock10Entry = {
  id: string;
  pdi_id: string;
  date: string;
  ia_metodologia?: string;
  ia_diagnostico?: string;
  teacher_evaluation?: string;
  created_at: string;
  updated_at: string;
};

export type Block10EvaluationInput = {
  date: string;
  ia_metodologia?: string;
  ia_diagnostico?: string;
  teacher_evaluation?: string;
};

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant' | 'developer';
  content: string;
  timestamp?: string;
};

export type ChatPart = {
  text?: string;
  inlineData?: {
    data: string;
    mimeType: string;
  };
};

export type CompletionRequest = {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
};

export type CompletionResponse = {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
};

export type UserRole = 'teacher' | 'coordinator' | 'principal' | 'admin';
export type AccessLevel = 'basic' | 'premium' | 'enterprise';

export type JsonValue = Json;