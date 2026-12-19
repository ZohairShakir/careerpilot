export type RazorpayInstance = {
  open(): void;
  on(name: string, callback: (response: { error?: { description?: string; metadata?: { order_id?: string; payment_id?: string } } }) => void): void;
};

declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance } }

let checkoutScriptPromise: Promise<void> | null = null;
export function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (checkoutScriptPromise) return checkoutScriptPromise;
  checkoutScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => { checkoutScriptPromise = null; script.remove(); reject(new Error("Could not load secure checkout")); };
    document.head.appendChild(script);
  });
  return checkoutScriptPromise;
}
