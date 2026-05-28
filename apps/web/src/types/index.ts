// Central type exports
export * from './pdi';
export * from './pdi-schema';
export * from './database';

// Re-export database types with aliases for backward compatibility
export type {
  Profile as UserProfile,
  School,
  Class,
  Student,
  Lesson,
  Assessment,
  PdiDocument,
  TermPlan,
  TeacherSchoolLink,
  UserFeedbackPreferences,
  UserSession,
  SchoolStats,
  PdiBlock10Entry,
  Block10EvaluationInput,
  ChatMessage,
  ChatPart,
  CompletionRequest,
  CompletionResponse,
  UserRole,
  AccessLevel,
  JsonValue
} from './database';

// Additional type exports for Assessment
export interface Question {
    id: string;
    text: string;
    type: 'multiple_choice' | 'true_false' | 'short_answer';
    options?: string[];
    correctAnswer?: string | boolean;
}

// Re-export PDIProfileData as PdiData for backward compatibility
export type { PDIProfileData as PdiData } from './pdi-schema';
