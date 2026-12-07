import type { Permission, RoleSlug } from "@/types";

export const ROLE_DEFINITIONS: Record<
  RoleSlug,
  { name: string; description: string; permissions: Permission[] }
> = {
  super_admin: {
    name: "Super Admin",
    description: "Full system control including roles, settings, security, and all content",
    permissions: [
      "dashboard:view",
      "news:read",
      "news:create",
      "news:edit",
      "news:review",
      "news:approve",
      "news:publish",
      "news:delete",
      "video:read",
      "video:manage",
      "video:sync",
      "constitution:read",
      "constitution:edit",
      "constitution:review",
      "constitution:publish",
      "legal:read",
      "legal:edit",
      "legal:review",
      "legal:publish",
      "media:manage",
      "users:manage",
      "settings:manage",
      "audit:view",
      "ai_presenter:manage",
      "ai_presenter:approve",
    ],
  },
  administrator: {
    name: "Administrator",
    description: "Manages news, videos, legal/constitution workflows, users, and settings",
    permissions: [
      "dashboard:view",
      "news:read",
      "news:create",
      "news:edit",
      "news:review",
      "news:approve",
      "news:publish",
      "news:delete",
      "video:read",
      "video:manage",
      "video:sync",
      "constitution:read",
      "constitution:edit",
      "constitution:review",
      "constitution:publish",
      "legal:read",
      "legal:edit",
      "legal:review",
      "legal:publish",
      "media:manage",
      "users:manage",
      "audit:view",
      "ai_presenter:manage",
      "ai_presenter:approve",
    ],
  },
  editor: {
    name: "Editor",
    description: "Reviews, approves, and publishes news articles and manages media",
    permissions: [
      "dashboard:view",
      "news:read",
      "news:create",
      "news:edit",
      "news:review",
      "news:approve",
      "news:publish",
      "video:read",
      "constitution:read",
      "legal:read",
      "media:manage",
      "ai_presenter:manage",
    ],
  },
  journalist: {
    name: "Journalist",
    description: "Creates and edits news drafts and submits them for editorial review",
    permissions: [
      "dashboard:view",
      "news:read",
      "news:create",
      "news:edit",
      "video:read",
      "constitution:read",
      "legal:read",
      "media:manage",
    ],
  },
  legal_reviewer: {
    name: "Legal Reviewer",
    description: "Authors, reviews, verifies, and approves Indian Constitution and Legal Awareness content",
    permissions: [
      "dashboard:view",
      "news:read",
      "news:review",
      "constitution:read",
      "constitution:edit",
      "constitution:review",
      "constitution:publish",
      "legal:read",
      "legal:edit",
      "legal:review",
      "legal:publish",
      "media:manage",
      "ai_presenter:approve",
    ],
  },
  video_manager: {
    name: "Video Manager",
    description: "Manages YouTube video embeds, categories, playlists, and channel sync",
    permissions: [
      "dashboard:view",
      "video:read",
      "video:manage",
      "video:sync",
      "media:manage",
      "ai_presenter:manage",
    ],
  },
};

export function hasPermission(roleSlug: RoleSlug, permission: Permission): boolean {
  const role = ROLE_DEFINITIONS[roleSlug];
  if (!role) return false;
  return role.permissions.includes(permission);
}

export function hasAnyPermission(
  roleSlug: RoleSlug,
  permissions: Permission[]
): boolean {
  return permissions.some((p) => hasPermission(roleSlug, p));
}
