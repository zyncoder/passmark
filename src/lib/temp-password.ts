import { randomInt } from "node:crypto"

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"

/** Random password without look-alike characters. The suffix meets complexity rules. */
export function generateTempPassword(): string {
  return Array.from({ length: 12 }, () => CHARS[randomInt(CHARS.length)]).join("") + "!1Aa"
}
