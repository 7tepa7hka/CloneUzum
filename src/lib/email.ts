import { Resend } from "resend";
import { logger } from "@/lib/logger";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL ?? "Uzum Market <no-reply@uzum-clone.uz>";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

/**
 * Единая точка отправки email. Реальная отправка ставится в очередь BullMQ
 * (см. src/lib/queue.ts, job "send-email") — этот модуль вызывается только
 * из воркера, чтобы падение Resend API не блокировало пользовательский запрос.
 */
export async function sendEmail({ to, subject, html }: SendEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    logger.warn({ to, subject }, "RESEND_API_KEY не задан — письмо не отправлено (dev-режим)");
    return { skipped: true as const };
  }

  const result = await resend.emails.send({ from: FROM, to, subject, html });
  if (result.error) {
    logger.error({ err: result.error, to }, "Ошибка отправки email через Resend");
    throw new Error(`Не удалось отправить письмо: ${result.error.message}`);
  }
  return result;
}

// -----------------------------------------------------------------------------
// Шаблоны транзакционных писем
// -----------------------------------------------------------------------------

export function orderConfirmationEmail(params: { orderNumber: string; total: string; name: string | null }) {
  return {
    subject: `Заказ ${params.orderNumber} оформлен`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #5B34EB;">Спасибо за заказ${params.name ? `, ${params.name}` : ""}!</h2>
        <p>Ваш заказ <strong>${params.orderNumber}</strong> принят в обработку.</p>
        <p>Сумма к оплате: <strong>${params.total}</strong></p>
        <p>Следить за статусом заказа можно в личном кабинете.</p>
      </div>
    `,
  };
}

export function passwordResetEmail(resetUrl: string) {
  return {
    subject: "Восстановление пароля",
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Восстановление пароля</h2>
        <p>Перейдите по ссылке, чтобы задать новый пароль. Ссылка действительна 1 час.</p>
        <a href="${resetUrl}" style="display:inline-block;background:#5B34EB;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;">Сбросить пароль</a>
      </div>
    `,
  };
}

export function sellerApplicationStatusEmail(params: { approved: boolean; companyName: string; reason?: string }) {
  return {
    subject: params.approved ? "Заявка продавца одобрена" : "Заявка продавца отклонена",
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>${params.approved ? "Добро пожаловать!" : "Заявка отклонена"}</h2>
        <p>Компания «${params.companyName}»: ${
          params.approved
            ? "ваша заявка на регистрацию продавца одобрена. Вы можете начать добавлять товары."
            : `заявка отклонена. Причина: ${params.reason ?? "не указана"}.`
        }</p>
      </div>
    `,
  };
}
