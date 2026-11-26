export const SITE_NAME = "lumora";
export const SITE_TAGLINE = "বাছাই করা ভিডিও, এক জায়গায়";
export const SITE_DESCRIPTION = "lumora — বাছাই করা ভিডিও দেখুন সহজে, সুন্দরভাবে।";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export function toBnDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}
