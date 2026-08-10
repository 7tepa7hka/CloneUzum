import { describe, it, expect } from "vitest";
import { hasMinimumRole, ROLES } from "@/constants/roles";

describe("hasMinimumRole", () => {
  it("пропускает точное совпадение роли", () => {
    expect(hasMinimumRole(ROLES.SELLER, ROLES.SELLER)).toBe(true);
  });

  it("пропускает роль выше требуемой", () => {
    expect(hasMinimumRole(ROLES.ADMIN, ROLES.MODERATOR)).toBe(true);
    expect(hasMinimumRole(ROLES.SUPER_ADMIN, ROLES.SELLER)).toBe(true);
  });

  it("блокирует роль ниже требуемой", () => {
    expect(hasMinimumRole(ROLES.CUSTOMER, ROLES.SELLER)).toBe(false);
    expect(hasMinimumRole(ROLES.MODERATOR, ROLES.ADMIN)).toBe(false);
  });

  it("GUEST не проходит ни одну содержательную проверку", () => {
    expect(hasMinimumRole(ROLES.GUEST, ROLES.CUSTOMER)).toBe(false);
  });

  it("SUPER_ADMIN проходит проверку на любую роль", () => {
    for (const role of Object.values(ROLES)) {
      expect(hasMinimumRole(ROLES.SUPER_ADMIN, role)).toBe(true);
    }
  });
});
