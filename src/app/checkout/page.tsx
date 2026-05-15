"use client";

import Link from "next/link";
import { ArrowLeft, BadgeCheck, ShieldCheck, XCircle } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { MockPaymentForm } from "@/components/checkout/mock-payment-form";
import { readLocalSnapshot, writeLocalSnapshot } from "@/lib/storage";

type CheckoutState = "idle" | "processing" | "success" | "failed";

const PRODUCT = {
  name: "Сапёр Pro",
  subtitle: "Пожизненный доступ",
  amount: 1000,
  currency: "₸",
} as const;

const PRO_FEATURES = [
  "Без рекламы навсегда",
  "Premium-скины и свои размеры поля",
  "Расширенная статистика и replay",
  "Pro badge в городском топе",
];

export default function CheckoutPage() {
  const [checkoutState, setCheckoutState] = useState<CheckoutState>("idle");
  const [receiptId, setReceiptId] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [number, setNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12 / 34");
  const [cvc, setCvc] = useState("123");

  const amountLabel = useMemo(
    () => `${PRODUCT.amount.toLocaleString("ru-RU")} ${PRODUCT.currency}`,
    []
  );

  const isBusy = checkoutState === "processing";
  const isComplete = checkoutState === "success" || checkoutState === "failed";

  useEffect(() => {
    const snapshot = readLocalSnapshot();
    document.documentElement.dataset.theme = snapshot.theme;
    document.documentElement.dataset.skin = snapshot.activeSkinId;
  }, []);

  function runMockPayment(outcome: "success" | "failed") {
    setCheckoutState("processing");

    window.setTimeout(() => {
      if (outcome === "failed") {
        setCheckoutState("failed");
        return;
      }

      const suffix = crypto.randomUUID().slice(0, 5).toUpperCase();
      const snapshot = readLocalSnapshot();
      writeLocalSnapshot({
        ...snapshot,
        proUnlocked: true,
        updatedAt: new Date().toISOString(),
      });
      setReceiptId(`MOCK-${new Date().getFullYear()}-${suffix}`);
      setCheckoutState("success");
    }, 1200);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runMockPayment("success");
  }

  return (
    <main className="stripe-checkout-page">
      <div className="stripe-checkout-shell">
        <header className="stripe-checkout-header">
          <Link className="stripe-back-link" href="/">
            <span className="stripe-checkout-logo" aria-hidden>
              💣
            </span>
            <ArrowLeft aria-hidden size={16} />
            Сапёр
          </Link>
          <span className="stripe-mock-pill">Demo · mock</span>
        </header>

        <div className="stripe-checkout-grid">
          <aside className="stripe-summary">
            <p className="stripe-merchant">Сапёр · Pro</p>
            <h1 className="stripe-product-title">{PRODUCT.name}</h1>
            <p className="stripe-product-sub">{PRODUCT.subtitle}</p>

            <div className="stripe-price-block">
              <span className="stripe-price">{amountLabel}</span>
              <span className="stripe-price-note">разовый платёж</span>
            </div>

            <ul className="stripe-feature-list">
              {PRO_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <div className="stripe-summary-total">
              <span>Итого</span>
              <strong>{amountLabel}</strong>
            </div>

            <p className="stripe-summary-foot">
              <ShieldCheck aria-hidden size={14} />
              Mock-режим: карта не списывается, банк не вызывается.
            </p>
          </aside>

          <section className="stripe-payment-panel">
            {checkoutState === "success" ? (
              <div className="stripe-status stripe-status-success">
                <BadgeCheck aria-hidden size={28} />
                <h2>Оплата прошла</h2>
                <p>
                  Pro активирован. Чек: <strong>{receiptId}</strong>
                </p>
                <Link className="stripe-pay-btn stripe-pay-btn-link" href="/">
                  Вернуться в игру
                </Link>
              </div>
            ) : checkoutState === "failed" ? (
              <div className="stripe-status stripe-status-failed">
                <XCircle aria-hidden size={28} />
                <h2>Карта отклонена</h2>
                <p>Демо-сценарий отказа. Попробуйте снова или используйте тестовую карту 4242…</p>
                <button
                  className="stripe-pay-btn"
                  onClick={() => setCheckoutState("idle")}
                  type="button"
                >
                  Попробовать снова
                </button>
              </div>
            ) : (
              <>
                <MockPaymentForm
                  amountLabel={amountLabel}
                  cvc={cvc}
                  disabled={isBusy}
                  email={email}
                  expiry={expiry}
                  name={name}
                  number={number}
                  onCvcChange={setCvc}
                  onEmailChange={setEmail}
                  onExpiryChange={setExpiry}
                  onNameChange={setName}
                  onNumberChange={setNumber}
                  onSubmit={handleSubmit}
                  processing={isBusy}
                />
                {!isComplete ? (
                  <button
                    className="stripe-fail-demo"
                    disabled={isBusy}
                    onClick={() => runMockPayment("failed")}
                    type="button"
                  >
                    Симулировать отказ (demo)
                  </button>
                ) : null}
              </>
            )}

            <footer className="stripe-powered">
              <span className="stripe-powered-mark">Сапёр</span>
              <span>Демо-оплата · без списания</span>
            </footer>
          </section>
        </div>
      </div>
    </main>
  );
}
