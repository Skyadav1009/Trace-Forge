/**
 * Tenant Isolation & Context Enforcement Middleware
 * Ensures all requests are validated against verified server-side membership records.
 * Prevents ID parameter tampering across organizations and projects.
 */

import { UserRole } from '../../shared/types/index.ts';

export interface AuthenticatedUserContext {
  userId: string;
  email: string;
  organizationId: string;
  role: UserRole;
  isSuperAdmin: boolean;
}

const ROLE_HIERARCHY: Record<UserRole, number> = {
  SUPER_ADMIN: 100,
  ORGANIZATION_ADMIN: 80,
  PROJECT_ADMIN: 60,
  DEVELOPER: 40,
  VIEWER: 20,
};

/**
 * Checks if a user's role meets or exceeds the required role level.
 */
export function hasMinimumRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return (ROLE_HIERARCHY[userRole] ?? 0) >= (ROLE_HIERARCHY[requiredRole] ?? 0);
}

/**
 * Verifies that a resource belongs to the current tenant organization.
 * Rejects any request where resourceOrganizationId !== userContext.organizationId,
 * unless the user is a verified SUPER_ADMIN.
 */
export function verifyTenantOwnership(
  userContext: AuthenticatedUserContext,
  resourceOrganizationId: string
): { allowed: boolean; reason?: string } {
  if (userContext.isSuperAdmin) {
    return { allowed: true };
  }

  if (!resourceOrganizationId) {
    return {
      allowed: false,
      reason: 'Tenant isolation violation: Resource organization ID is missing or invalid.',
    };
  }

  if (userContext.organizationId !== resourceOrganizationId) {
    return {
      allowed: false,
      reason: `Forbidden: Tenant mismatch. Attempted access to organization "${resourceOrganizationId}" from context "${userContext.organizationId}".`,
    };
  }

  return { allowed: true };
}
