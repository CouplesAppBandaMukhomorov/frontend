import { apiRequest } from "./client";

export type CoupleRole = "creator" | "invitee";

export interface CustomQuestion { question: string; answer: string }
export type Answers = Record<string, string | null | undefined>;
export interface SelfQuestionnaireTasteAndPreferences extends Answers {
  favorite_food?: string | null;
  favorite_sweets?: string | null;
  favorite_fruits_and_berries?: string | null;
  favorite_color?: string | null;
  favorite_smell?: string | null;
  favorite_flowers?: string | null;
  dislikes?: string | null;
  favorite_drink?: string | null;
  favorite_movies?: string | null;
  favorite_series?: string | null;
  favorite_singer_and_band?: string | null;
  favorite_song?: string | null;
  favorite_activities?: string | null;
  shoe_size?: string | null;
  clothing_size?: string | null;
  favorite_leisure_locations?: string | null;
}
export interface SelfQuestionnaire {
  taste_and_preferences?: SelfQuestionnaireTasteAndPreferences;
  character_and_communication?: Answers;
  health_and_habits?: Answers;
  values_and_principles?: Answers;
  everyday_life_and_rituals?: Answers;
  custom_questions?: CustomQuestion[];
}
export interface CoupleQuestionnaire extends Answers {
  custom_questions?: never;
}
export interface CoupleQuestionnairePayload {
  meeting_and_history?: Answers;
  being_a_couple?: Answers;
  romance_and_intimacy?: Answers;
}

const personalCoupleSections = {
  meeting_and_history: ["first_impression"],
  being_a_couple: ["what_i_value_in_relationship", "my_understanding_of_good_relationship"],
  romance_and_intimacy: ["my_ideal_evening", "what_i_consider_care_in_couple"],
} as const;

export function flattenCoupleQuestionnaire(value: CoupleQuestionnairePayload | CoupleQuestionnaire | null | undefined): CoupleQuestionnaire {
  if (!value) return {};
  const answers: CoupleQuestionnaire = {};
  for (const [section, keys] of Object.entries(personalCoupleSections)) {
    const sectionAnswers = (value as CoupleQuestionnairePayload)[section as keyof CoupleQuestionnairePayload];
    for (const key of keys) {
      const answer = sectionAnswers?.[key] ?? (value as CoupleQuestionnaire)[key];
      if (answer !== undefined) answers[key] = answer;
    }
  }
  return answers;
}

export function nestCoupleQuestionnaire(value: CoupleQuestionnaire): CoupleQuestionnairePayload {
  return Object.fromEntries(Object.entries(personalCoupleSections).map(([section, keys]) => [
    section,
    Object.fromEntries(keys.filter(key => value[key] !== undefined).map(key => [key, value[key]])),
  ])) as CoupleQuestionnairePayload;
}
export interface SharedQuestionnaire {
  [key: string]: string | null | CustomQuestion[] | undefined;
  custom_questions?: CustomQuestion[];
}

export interface Couple {
  id: string;
  title: string;
  together_since: string;
  wedding_date: string | null;
  timezone: string;
  days_together: number | null;
  my_role: CoupleRole;
  members: { avatar_url?: string | null; id: string; display_name: string; role: CoupleRole; email?: string | null; birthday?: string | null; birth_date?: string | null; questionnaire?: SelfQuestionnaire | null; couple_questionnaire?: CoupleQuestionnairePayload | CoupleQuestionnaire | null }[];
  questionnaire?: SharedQuestionnaire | null;
}

export interface CreateCloudSettings {
  title: string;
  together_since: string;
  wedding_date?: string;
  timezone: string;
}

export function createCloud(settings: CreateCloudSettings): Promise<Couple> {
  return apiRequest<Couple>("/couples", {
    method: "POST",
    body: JSON.stringify(settings),
  });
}

export function getMyCouple(): Promise<Couple> {
  return apiRequest<Couple>("/couples/me");
}

export function updateCoupleQuestionnaire(questionnaire: SharedQuestionnaire, changes?: Partial<Pick<Couple, "title" | "together_since" | "wedding_date">>): Promise<Couple> {
  return apiRequest<Couple>("/couples/me", { method: "PATCH", body: JSON.stringify({ questionnaire, ...changes }) });
}
