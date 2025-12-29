# LearningSTRIBE - Stripe E-commerce Learning Project

A MiCRO Project built to learn and Simulate Stripe payment integration. This project demonstrates how to integrate Stripe payments into an ASP.NET Core 9 backend with an Angular 20.0.5 frontend.

## 🎯 Project Overview

This is a learning project focused on understanding Stripe payment processing. The application simulates a simple online store where users can browse products, add them to a cart, and complete payments using Stripe.

## 🛠️ Tech Stack

### Backend

- **ASP.NET Core 9** - Web API
- **Entity Framework Core** - ORM for database operations
- **SQL Server** - Database
- **Stripe.net** (v50.1.0) - Stripe payment integration

### Frontend

- **Angular 20.0.5** - Frontend framework
- **Stripe.js** - Stripe Elements for payment forms
- **TypeScript** - Type-safe JavaScript
- **RxJS** - Reactive programming

## ✨ Current Features

- ✅ Product catalog with seeded sample products
- ✅ Shopping cart functionality
- ✅ Stripe payment integration (Card Element)
- ✅ Order creation and management
- ✅ Order status updates (Pending → Completed/Failed)
- ✅ Responsive UI design

## 🔄 Payment Flow

1. User browses products and adds items to cart
2. User proceeds to checkout
3. Backend creates Stripe PaymentIntent and Order (status: "Pending")
4. Frontend displays Stripe Card Element for payment
5. User enters card details and submits payment
6. Stripe processes payment
7. On success: Order status updates to "Completed"
8. On failure: Order status updates to "Failed"
