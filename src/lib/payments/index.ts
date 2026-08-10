import { clickProvider } from "./click";
import { paymeProvider } from "./payme";
import { uzumBankProvider } from "./uzum-bank";
import type { PaymentProvider } from "./types";

export type OnlinePaymentMethod = "CLICK" | "PAYME" | "UZUM_BANK";

const providers: Record<OnlinePaymentMethod, PaymentProvider> = {
  CLICK: clickProvider,
  PAYME: paymeProvider,
  UZUM_BANK: uzumBankProvider,
};

export function getPaymentProvider(method: OnlinePaymentMethod): PaymentProvider {
  return providers[method];
}

export * from "./types";
export { clickProvider, CLICK_ERROR } from "./click";
export { paymeProvider, PAYME_ERROR, paymeError } from "./payme";
export { uzumBankProvider } from "./uzum-bank";
