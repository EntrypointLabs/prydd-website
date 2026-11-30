/** Letters and digits only, 4 to 16 long. Wider than today's 7-character codes on purpose. */
const REFERRAL_CODE = /^[A-Za-z0-9]{4,16}$/

/**
 * The canonical, uppercase form of a referral code, or null when the input
 * cannot be one. Format only: whether the code exists is never checked here,
 * so the invite page cannot be used to enumerate real codes.
 */
export function normalizeReferralCode(input: string | null | undefined): string | null {
  if (!input) return null
  const code = input.trim()
  return REFERRAL_CODE.test(code) ? code.toUpperCase() : null
}
