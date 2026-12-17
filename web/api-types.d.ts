// Generated from openapi.yaml. Do not edit.
export type Error = { "error": string; "retryAfterSeconds"?: number };
export type Credentials = { "identifier"?: string; "username"?: string; "password": string; "kind"?: "email" | "phone"; "name"?: string; "adult"?: boolean; "timezone"?: string };
export type StartRequest = { "deck": string; "mode": "battle" | "cards" | "sprint" | "mistakes" | "matching"; "count"?: 5 | 10 | 15 | 20; "lang"?: "ru" | "en" | "kz" };
export type AnswerRequest = { "run": string; "index": number; "answer"?: number; "known"?: boolean };
export type PetHelpRequest = { "run": string; "index": number };
export type Question = { "prompt": string; "options": Array<string>; "type": "choice" | "truefalse" | "fill" };
export type RunResponse = { "id": string; "mode": string; "total"?: number; "question": Question; "combat": {  } };
export type ProfileUpdate = { "nickname": string; "birthday"?: string; "bio"?: string; "timezone"?: string; "revision"?: number };
export type ProfileResponse = { "nickname": string; "birthday": string; "bio": string; "timezone": string; "revision": number; "contacts": Array<{ "kind": string; "value": string; "verified"?: number }>; "avatar": { "kind": "hero" | "photo"; "hero": string; "version": number; "url"?: string | null; "hasPhoto": boolean } };
export type StateResponse = { "profile": { "code": string; "name": string; "coins": number; "xp": number; "owned": Array<string> }; "decks": Array<{  }>; "runs": Array<{  }>; "friends": Array<{  }>; "ai": boolean };
export type ApiPath = "/api/answer" | "/api/auth/change" | "/api/auth/login" | "/api/auth/logout" | "/api/auth/platform" | "/api/auth/recover" | "/api/auth/recovery-code" | "/api/auth/register" | "/api/avatar" | "/api/challenge" | "/api/daily" | "/api/decks" | "/api/duel" | "/api/duel-answer" | "/api/duel-respond" | "/api/flip" | "/api/focus" | "/api/friends" | "/api/heartbeat" | "/api/hero" | "/api/item" | "/api/lecture" | "/api/match-answer" | "/api/match-board" | "/api/meta" | "/api/note" | "/api/pet-help" | "/api/planner" | "/api/planner/event" | "/api/preferences" | "/api/profile" | "/api/profile/avatar" | "/api/profile/contacts" | "/api/resources" | "/api/review" | "/api/run-language" | "/api/start" | "/api/state" | "/api/study-context" | "/api/timetable" | "/api/tutor" | "/api/unequip" | "/api/use-item";
