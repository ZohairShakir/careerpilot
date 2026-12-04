export const OFFER_CONFIG = {
  REGULAR_PRICE: 49,
  FLASH_PRICE: 49,
  FLASH_MINUTES: 10,
  LAUNCH_PRICE: 49,
  POST_LAUNCH_PRICE: 49,
  LAUNCH_CAP: 20,
  RESERVATION_MINUTES: 15,
} as const;

export type PriceTier = "flash_100" | "launch_149" | "regular_299" | "fixed_49" | "legacy";
export type OfferStatus = {
  launchActive: boolean;
  spotsLeft: number | null;
  currentPrice: number;
  fallbackPrice: number;
  regularPrice: number;
  flashActive: boolean;
  flashExpiresAt: string | null;
};
export const priceTier = (price: number): PriceTier => price === OFFER_CONFIG.REGULAR_PRICE ? "fixed_49" : price === OFFER_CONFIG.FLASH_PRICE ? "flash_100" : price === OFFER_CONFIG.LAUNCH_PRICE ? "launch_149" : "regular_299";

export function launchEnabled() { return false; }
export function offerCampaign() {
  const key = process.env.RAZORPAY_KEY_ID || "";
  if (key.startsWith("rzp_test_")) return `test:${process.env.LAUNCH_TEST_RUN || "default"}`;
  if (key.startsWith("rzp_live_")) return "live:launch-v1";
  throw new Error("A server Razorpay test or live key is required");
}
