/**
 * Centralized Storage Keys Registry
 *
 * Provides a single source of truth for all browser localStorage and sessionStorage keys
 * used across the Scot sports biometric scouting platform.
 */

export const STORAGE_KEYS = {
  FEED_POSTS: "scot_feed_posts",
  PLAYER_VAULT: "scot_player_vault",
  ADMIN_REGISTRATIONS: "scot_admin_registrations",
  ADMIN_CODES: "scot_admin_special_codes",
  ADMIN_SESSION: "scot_active_admin_session",
  USER_SETTINGS: "scot_user_settings",
  USER_PLAN: "scot_user_plan",
  APP_LANG: "scot_app_lang",
  ONBOARDING_CHOICE: "scot_onboarding_choice",
  GEMINI_KEY_PREFIX: "scoutai_gemini_key_",
  PENDING_AUTH_PROFILE: "scot_pending_auth_profile",
  POST_NOTIFICATIONS: "scot_post_notifications",
  TUTORIAL_PREFIX: "scot_tutorial_completed_",
  IS_ACCREDITED: "scot_is_accredited",
  ACCREDITED_CODE: "scot_accredited_code",
  FOLLOWERS: "scot_followers",
  FOLLOWING: "scot_following",
  CLUB_TEAMS: "scot_club_teams",
  PRIVATE_FIELDS: "scot_private_fields",
  ROLE_PROFILE: "scot_role_profile",
  NOTIFICATIONS: "scot_notifications",
  THEME: "scoutai_theme",
  PRIMARY_MODEL: "scoutai_primary_model",
  DEMO_MODE: "scot_demo_mode",
  MEDIA_CLIPS: "scot_media_clips",
  PROFILE_RECORDS: "scot_profile_records",
  LEGACY_GEMINI_KEY: "scoutai_gemini_key",
  SUPPORT_FEEDBACK: "scot_support_feedback",
  SITE_CONFIG: "scot_site_config_v1",
  SITE_BANNER: "scot_site_banner_v1",
  ADMIN_SPORT_SCHEMAS: "scot_admin_sport_schemas",
  ADMIN_PROFILES_LOCAL: "scot_admin_profiles_local",
  ADMIN_AUDIT_LOGS: "scot_admin_audit_logs",
  ADMIN_SECURITY_EVENTS: "scot_admin_security_events",
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
