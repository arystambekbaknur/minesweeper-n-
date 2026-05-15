"use client";

import { CreditCard, Lock } from "lucide-react";
import { type FormEvent } from "react";

export type CardFormValues = {
  email: string;
  name: string;
  number: string;
  expiry: string;
  cvc: string;
};

export function MockPaymentForm({
  amountLabel,
  disabled,
  email,
  name,
  number,
  expiry,
  cvc,
  onEmailChange,
  onNameChange,
  onNumberChange,
  onExpiryChange,
  onCvcChange,
  onSubmit,
  processing,
}: {
  amountLabel: string;
  disabled: boolean;
  email: string;
  name: string;
  number: string;
  expiry: string;
  cvc: string;
  onEmailChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onNumberChange: (value: string) => void;
  onExpiryChange: (value: string) => void;
  onCvcChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  processing: boolean;
}) {
  return (
    <form className="stripe-form" onSubmit={onSubmit}>
      <div className="stripe-field">
        <label className="stripe-label" htmlFor="checkout-email">
          Email
        </label>
        <input
          autoComplete="email"
          className="stripe-input"
          disabled={disabled}
          id="checkout-email"
          inputMode="email"
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
      </div>

      <p className="stripe-section-title">Способ оплаты</p>

      <div className="stripe-method active">
        <CreditCard aria-hidden size={18} />
        <span>Карта</span>
        <span className="stripe-method-badge">Mock</span>
      </div>

      <div className="stripe-field">
        <label className="stripe-label" htmlFor="checkout-name">
          Имя на карте
        </label>
        <input
          autoComplete="cc-name"
          className="stripe-input"
          disabled={disabled}
          id="checkout-name"
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="IVAN IVANOV"
          required
          type="text"
          value={name}
        />
      </div>

      <div className="stripe-field">
        <label className="stripe-label" htmlFor="checkout-number">
          Номер карты
        </label>
        <div className="stripe-input-wrap">
          <input
            autoComplete="cc-number"
            className="stripe-input stripe-input-icon"
            disabled={disabled}
            id="checkout-number"
            inputMode="numeric"
            maxLength={19}
            onChange={(event) => onNumberChange(formatCardNumber(event.target.value))}
            placeholder="4242 4242 4242 4242"
            required
            type="text"
            value={number}
          />
          <CardBrand number={number} />
        </div>
      </div>

      <div className="stripe-field-row">
        <div className="stripe-field">
          <label className="stripe-label" htmlFor="checkout-expiry">
            Срок
          </label>
          <input
            autoComplete="cc-exp"
            className="stripe-input"
            disabled={disabled}
            id="checkout-expiry"
            inputMode="numeric"
            maxLength={5}
            onChange={(event) => onExpiryChange(formatExpiry(event.target.value))}
            placeholder="MM / YY"
            required
            type="text"
            value={expiry}
          />
        </div>
        <div className="stripe-field">
          <label className="stripe-label" htmlFor="checkout-cvc">
            CVC
          </label>
          <input
            autoComplete="cc-csc"
            className="stripe-input"
            disabled={disabled}
            id="checkout-cvc"
            inputMode="numeric"
            maxLength={4}
            onChange={(event) => onCvcChange(event.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="123"
            required
            type="text"
            value={cvc}
          />
        </div>
      </div>

      <button className="stripe-pay-btn" disabled={disabled || processing} type="submit">
        {processing ? (
          <span className="stripe-pay-processing">
            <span className="stripe-spinner" />
            Обработка…
          </span>
        ) : (
          <>
            <Lock aria-hidden size={16} />
            Оплатить {amountLabel}
          </>
        )}
      </button>

      <p className="stripe-secure">
        <Lock aria-hidden size={12} />
        Демо-оплата. Деньги не списываются.
      </p>
    </form>
  );
}

function CardBrand({ number }: { number: string }) {
  const digits = number.replace(/\s/g, "");
  let label = "CARD";

  if (digits.startsWith("4")) {
    label = "VISA";
  } else if (digits.startsWith("5")) {
    label = "MC";
  } else if (digits.startsWith("3")) {
    label = "AMEX";
  }

  return <span className="stripe-card-brand">{label}</span>;
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}
