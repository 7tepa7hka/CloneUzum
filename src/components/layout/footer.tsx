import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/layout/logo";

const PAYMENT_SYSTEMS = ["Click", "Payme", "Uzum Bank", "Visa", "Mastercard", "Humo", "Uzcard"];

export async function Footer() {
  const t = await getTranslations("footer");

  const columns = [
    {
      title: t("customers"),
      links: [
        { href: "/how-to-order", label: t("howToOrder") },
        { href: "/payment-methods", label: t("paymentMethods") },
        { href: "/delivery-info", label: t("deliveryInfo") },
        { href: "/returns", label: t("returns") },
        { href: "/faq", label: t("faq") },
      ],
    },
    {
      title: t("sellers"),
      links: [
        { href: "/become-seller", label: t("becomeSeller") },
        { href: "/seller-terms", label: t("sellerTerms") },
        { href: "/seller-support", label: t("sellerSupport") },
      ],
    },
    {
      title: t("company"),
      links: [
        { href: "/about", label: t("about") },
        { href: "/contacts", label: t("contacts") },
        { href: "/vacancies", label: t("vacancies") },
        { href: "/privacy-policy", label: t("privacyPolicy") },
        { href: "/terms-of-use", label: t("termsOfUse") },
      ],
    },
  ];

  return (
    <footer className="mt-16 border-t border-[var(--color-ink-100)] bg-[var(--color-ink-950)] pb-24 pt-12 text-[var(--color-ink-300)] lg:pb-12">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Logo className="[&_text]:fill-white" />
          <p className="mt-3 max-w-[220px] text-[13px] leading-relaxed text-[var(--color-ink-400)]">
            Маркетплейс с тысячами товаров от проверенных продавцов по всему Узбекистану.
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="mb-3 text-sm font-semibold text-white">{column.title}</h3>
            <ul className="flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[13px] transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container-page mt-10 flex flex-col gap-6 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px]">{t("paymentSystems")}:</span>
          {PAYMENT_SYSTEMS.map((system) => (
            <span
              key={system}
              className="rounded-[var(--radius-xs)] border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-[var(--color-ink-200)]"
            >
              {system}
            </span>
          ))}
        </div>

        <p className="text-[12px] text-[var(--color-ink-500)]">
          © {new Date().getFullYear()} Bozor. {t("copyright")}.
        </p>
      </div>
    </footer>
  );
}
