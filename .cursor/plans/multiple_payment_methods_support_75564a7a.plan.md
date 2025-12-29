---
name: Multiple Payment Methods Support
overview: Upgrade from Card Element to Payment Element to support multiple payment methods (cards, Link, Apple Pay, Google Pay, etc.) in the Stripe checkout flow.
todos:
  - id: backend-payment-methods
    content: Update StripeService.cs to enable AutomaticPaymentMethods instead of card-only
    status: pending
  - id: frontend-payment-element
    content: Replace Card Element with Payment Element in checkout component setupStripeElements method
    status: pending
  - id: frontend-confirm-payment
    content: Update handleSubmit to use confirmPayment() instead of confirmCardPayment()
    status: pending
    dependencies:
      - frontend-payment-element
  - id: frontend-html-update
    content: Update checkout.html template for Payment Element (change card-element to payment-element, update labels)
    status: pending
  - id: remove-card-errors
    content: Remove manual card error handling since Payment Element handles errors automatically
    status: pending
    dependencies:
      - frontend-payment-element
---

# Multiple Payment Methods Support

## Overview

Upgrade the checkout flow from Card Element to Payment Element to support multiple payment methods including cards, Link, Apple Pay, Google Pay, and other Stripe-supported payment methods.

## Current State

- Using **Card Element** - only supports card payments
- Using `confirmCardPayment()` method
- Backend configured for card-only payments

## Target State

- Using **Payment Element** - supports multiple payment methods
- Using `confirmPayment()` method (works with Payment Element)
- Backend configured to allow multiple payment method types

## Implementation Plan

### 1. Backend Changes

**File**: `STRIBEproject/Services/StripeService.cs`

- Change from `PaymentMethodTypes = ["card"] `to `AutomaticPaymentMethods` with `Enabled = true`
- This allows Stripe to automatically show all available payment methods based on your Stripe account settings

### 2. Frontend Changes

**File**: `frontend/src/app/components/checkout/checkout.ts`

- Replace Card Element with Payment Element
- Update `setupStripeElements()` to create Payment Element instead of Card Element
- Update `handleSubmit()` to use `confirmPayment()` instead of `confirmCardPayment()`
- Remove card-specific error handling (Payment Element handles this internally)

**File**: `frontend/src/app/components/checkout/checkout.html`

- Update the container div from `id="card-element"` to `id="payment-element"`
- Update label text to be more generic ("Payment Details" instead of "Card Details")
- Remove card-errors div (Payment Element handles errors internally)

### 3. Payment Methods Available

With Payment Element, Stripe automatically shows:

- **Cards** (Visa, Mastercard, Amex, etc.)
- **Link** (Stripe's one-click payment)
- **Apple Pay** (if on Safari/iOS)
- **Google Pay** (if on Chrome/Android)
- **Other methods** based on your Stripe account settings and location

### 4. Benefits

- **Better UX**: Users can choose their preferred payment method
- **Higher conversion**: More payment options = more completed payments
- **Automatic updates**: Stripe handles new payment methods automatically
- **Mobile optimized**: Apple Pay/Google Pay work seamlessly on mobile

## Implementation Steps

1. Update backend StripeService to enable automatic payment methods
2. Replace Card Element with Payment Element in checkout component
3. Update payment confirmation to use confirmPayment()
4. Update HTML template for Payment Element
5. Test with multiple payment methods
6. Remove card-specific code and error handling