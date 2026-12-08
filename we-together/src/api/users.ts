import { apiRequest } from "./client";
import { nestCoupleQuestionnaire } from "./createCloud";
import type { CoupleQuestionnaire, CoupleQuestionnairePayload, SelfQuestionnaire } from "./createCloud";

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  birthday?: string | null;
  birth_date?: string | null;
  avatar_url: string | null;
  created_at: string;
  questionnaire?: SelfQuestionnaire | null;
  couple_questionnaire?: CoupleQuestionnairePayload | CoupleQuestionnaire | null;
  couple_questionnaire_version?: string | null;
}

export function getMyProfile(): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me");
}

export type ProfileChanges = Partial<Pick<UserProfile, "email" | "display_name" | "avatar_url" | "birthday">>;

export function updateMyProfile(changes: ProfileChanges): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function changeMyPassword(currentPassword: string, newPassword: string): Promise<null> {
  return apiRequest<null>("/users/me/password", {
    method: "PATCH",
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
}

export function updateMyQuestionnaires(questionnaire: SelfQuestionnaire, coupleQuestionnaire?: CoupleQuestionnaire, version?: string): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ questionnaire, ...(coupleQuestionnaire ? {
      couple_questionnaire: nestCoupleQuestionnaire(coupleQuestionnaire),
      couple_questionnaire_version: version,
    } : {}) }),
  });
}
