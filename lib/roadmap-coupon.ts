export const ROADMAP_COUPON_CODE = "SANJEEV50";
export const ROADMAP_DISCOUNT_AMOUNT = 9950;

export function roadmapCoupon(code: string | null | undefined) {
  return code?.trim().toUpperCase() === ROADMAP_COUPON_CODE ? ROADMAP_COUPON_CODE : null;
}

export function roadmapAmountForCoupon(code: string | null | undefined) {
  return roadmapCoupon(code) ? ROADMAP_DISCOUNT_AMOUNT : 19900;
}
