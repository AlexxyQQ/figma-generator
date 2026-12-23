import type { DesignSystem, RadiusName, SpacingName, TextStyleName, TypeStyle } from './schema';

/**
 * Read a role from a design system. Types are the only imports, so this file is safe to bundle into
 * the Figma sandbox.
 */

function stepFor<T extends { id: string }>(steps: readonly T[], id: string, role: string): T {
  const step = steps.find((candidate) => candidate.id === id);
  if (!step) throw new Error(`"${role}" points at "${id}", which does not exist`);
  return step;
}

export function typeStyleFor({ typography }: DesignSystem, role: TextStyleName): TypeStyle {
  return stepFor(typography.styles, typography.roles[role], role);
}

export function spacingFor({ spacing }: DesignSystem, role: SpacingName): number {
  return stepFor(spacing.steps, spacing.roles[role], role).value;
}

export function radiusFor({ radius }: DesignSystem, role: RadiusName): number {
  return stepFor(radius.steps, radius.roles[role], role).value;
}

/** Every role with the step it uses, in the order the style lists its roles. */
export function typeRoles(designSystem: DesignSystem): [TextStyleName, TypeStyle][] {
  return rolesOf(designSystem.typography.roles, (role) => typeStyleFor(designSystem, role));
}

export function spacingRoles(designSystem: DesignSystem): [SpacingName, number][] {
  return rolesOf(designSystem.spacing.roles, (role) => spacingFor(designSystem, role));
}

export function radiusRoles(designSystem: DesignSystem): [RadiusName, number][] {
  return rolesOf(designSystem.radius.roles, (role) => radiusFor(designSystem, role));
}

function rolesOf<Role extends string, T>(
  roles: Record<Role, string>,
  read: (role: Role) => T,
): [Role, T][] {
  return (Object.keys(roles) as Role[]).map((role) => [role, read(role)]);
}
