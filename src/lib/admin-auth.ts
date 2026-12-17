import { NextRequest } from "next/server";

export function getAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || "bella-admin-2026";
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const headerCode = req.headers.get("x-admin-passcode")?.trim();
  return Boolean(headerCode && headerCode === getAdminPasscode());
}
