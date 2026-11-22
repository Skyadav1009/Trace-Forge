import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyTenantOwnership, hasMinimumRole, AuthenticatedUserContext } from './tenant-context.ts';

test('Tenant Isolation: blocks cross-tenant resource access', () => {
  const userContext: AuthenticatedUserContext = {
    userId: 'usr_org1_alice',
    email: 'alice@acme.corp',
    organizationId: 'org_acme',
    role: 'DEVELOPER',
    isSuperAdmin: false,
  };

  // Same org access -> Allowed
  const sameOrgResult = verifyTenantOwnership(userContext, 'org_acme');
  assert.equal(sameOrgResult.allowed, true);

  // Different org access -> Blocked
  const diffOrgResult = verifyTenantOwnership(userContext, 'org_globex');
  assert.equal(diffOrgResult.allowed, false);
  assert.match(diffOrgResult.reason || '', /Tenant mismatch/);

  // Empty org access -> Blocked
  const emptyOrgResult = verifyTenantOwnership(userContext, '');
  assert.equal(emptyOrgResult.allowed, false);
});

test('Tenant Isolation: allows verified SUPER_ADMIN cross-tenant override', () => {
  const superAdminContext: AuthenticatedUserContext = {
    userId: 'usr_root',
    email: 'root@traceforge.internal',
    organizationId: 'org_traceforge_ops',
    role: 'SUPER_ADMIN',
    isSuperAdmin: true,
  };

  const check = verifyTenantOwnership(superAdminContext, 'org_any_customer');
  assert.equal(check.allowed, true);
});

test('RBAC: hasMinimumRole verifies strict role hierarchy', () => {
  assert.equal(hasMinimumRole('SUPER_ADMIN', 'DEVELOPER'), true);
  assert.equal(hasMinimumRole('ORGANIZATION_ADMIN', 'PROJECT_ADMIN'), true);
  assert.equal(hasMinimumRole('DEVELOPER', 'DEVELOPER'), true);
  assert.equal(hasMinimumRole('VIEWER', 'DEVELOPER'), false);
  assert.equal(hasMinimumRole('DEVELOPER', 'ORGANIZATION_ADMIN'), false);
});
