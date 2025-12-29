---
name: Stripe E-commerce Integration
overview: Build a simple e-commerce store with ASP.NET Core 9 backend and Angular 20.0.5 frontend to learn Stripe payment integration. The backend will create payment intents, manage products/orders, and the frontend will display products and handle Stripe checkout.
todos:
  - id: backend-db-setup
    content: "Set up Entity Framework Core with SQL Server: add packages, create Product/Order/OrderItem models, create ApplicationDbContext, configure connection string"
    status: completed
  - id: backend-stripe-service
    content: Create StripeService to configure Stripe API key and implement CreatePaymentIntentAsync method
    status: completed
  - id: backend-controllers
    content: Create ProductsController (GET products) and PaymentController (POST create-intent endpoint)
    status: completed
    dependencies:
      - backend-db-setup
      - backend-stripe-service
  - id: backend-seeding
    content: Create DbInitializer to seed 3-5 sample products and configure it to run on startup
    status: completed
    dependencies:
      - backend-db-setup
  - id: backend-cors-config
    content: Configure CORS in Program.cs to allow Angular frontend requests
    status: completed
  - id: frontend-setup
    content: Create Angular 20.0.5 project, install Stripe.js packages, configure environment files with API URL and Stripe publishable key
    status: completed
  - id: frontend-interfaces
    content: Create TypeScript interfaces for Product, Order, OrderItem, and PaymentIntent request/response in interfaces folder
    status: completed
    dependencies:
      - frontend-setup
  - id: frontend-services
    content: Create ProductService and PaymentService with HTTP methods to call backend APIs
    status: completed
    dependencies:
      - frontend-interfaces
  - id: frontend-components
    content: Create ProductList, ShoppingCart, and Checkout components with Stripe Elements integration
    status: completed
    dependencies:
      - frontend-services
  - id: frontend-routing
    content: Configure Angular routes for product list, cart, and checkout pages
    status: completed
    dependencies:
      - frontend-components
---

# Stripe E-commerce Learning Project

## Overview

A minimal e-commerce application to learn Stripe payment integration. The backend creates Stripe Payment Intents and manages products/orders, while the Angular frontend displays products and processes payments using Stripe Elements.

## Architecture Flow

```mermaid
flowchart TD
    A[Angular Frontend] -->|GET /api/products| B[ProductsController]
    A -->|POST /api/payment/create-intent| C[PaymentController]
    A -->|Stripe Elements| D[Stripe Payment]
    
    B --> E[ProductService]
    E --> F[DbContext]
    
    C --> G[PaymentService]
    G --> H[Stripe API]
    G --> F
    
    F --> I[(SQL Server Database)]
    
    D -->|Webhook| C
```



## Backend Implementation (ASP.NET Core 9)

### 1. Database Setup

- **File**: `STRIBEproject/STRIBEproject.csproj`
- Add Entity Framework Core packages: `Microsoft.EntityFrameworkCore.SqlServer`, `Microsoft.EntityFrameworkCore.Tools`, `Microsoft.EntityFrameworkCore.Design`
- **File**: `STRIBEproject/Models/Product.cs`
- Properties: Id, Name, Description, Price (decimal), ImageUrl, StockQuantity
- **File**: `STRIBEproject/Models/Order.cs`
- Properties: Id, StripePaymentIntentId, TotalAmount, Status, CreatedAt
- **File**: `STRIBEproject/Models/OrderItem.cs`
- Properties: Id, OrderId, ProductId, Quantity, Price
- **File**: `STRIBEproject/Data/ApplicationDbContext.cs`
- DbContext with DbSets for Product, Order, OrderItem
- Configure relationships and constraints

### 2. Stripe Configuration

- **File**: `STRIBEproject/Services/StripeService.cs`
- Configure Stripe API key from appsettings.json
- Method: `CreatePaymentIntentAsync(decimal amount, string currency)` - creates Stripe PaymentIntent
- **File**: `STRIBEproject/Program.cs`
- Register StripeService, ApplicationDbContext, and ProductService
- Configure CORS for Angular frontend
- Configure SQL Server connection string in appsettings.json

### 3. API Controllers

- **File**: `STRIBEproject/Controllers/ProductsController.cs`
- `GET /api/products` - Returns all products
- `GET /api/products/{id}` - Returns single product
- **File**: `STRIBEproject/Controllers/PaymentController.cs`
- `POST /api/payment/create-intent` - Creates Stripe PaymentIntent, saves order to database
    - Request: `{ productIds: number[], quantities: number[] }`
    - Response: `{ clientSecret: string, orderId: number }`

### 4. Database Seeding

- **File**: `STRIBEproject/Data/DbInitializer.cs`
- Seed 3-5 sample products (e.g., "Laptop", "Mouse", "Keyboard", "Monitor", "Headphones")
- Run migrations and seed on application startup

## Frontend Implementation (Angular 20.0.5)

### 1. Project Setup

- Create Angular project in `frontend/` directory
- Install Stripe.js: `@stripe/stripe-js` and `@stripe/stripe-angular` (or use Stripe Elements directly)
- Configure API base URL in environment files

### 2. Models/Interfaces

- **File**: `frontend/src/app/interfaces/product.interface.ts`
- Product interface matching backend model
- **File**: `frontend/src/app/interfaces/order.interface.ts`
- Order and OrderItem interfaces
- **File**: `frontend/src/app/interfaces/payment.interface.ts`
- PaymentIntent request/response interfaces

### 3. Services

- **File**: `frontend/src/app/services/product.service.ts`
- `getProducts()` - Fetch all products
- `getProduct(id)` - Fetch single product
- **File**: `frontend/src/app/services/payment.service.ts`
- `createPaymentIntent(productIds, quantities)` - Call backend to create PaymentIntent

### 4. Components

- **File**: `frontend/src/app/components/product-list/product-list.component.ts/html/css`
- Display grid/list of products with name, price, image, "Add to Cart" button
- **File**: `frontend/src/app/components/shopping-cart/shopping-cart.component.ts/html/css`
- Display cart items, quantities, total
- "Checkout" button
- **File**: `frontend/src/app/components/checkout/checkout.component.ts/html/css`
- Integrate Stripe Elements (Card Element)
- Collect payment details
- Submit payment using clientSecret from backend
- Show success/error messages

### 5. Routing & App Structure

- **File**: `frontend/src/app/app.routes.ts`
- Routes: `/` (product list), `/cart`, `/checkout`
- **File**: `frontend/src/app/app.config.ts`
- Configure HTTP client with base URL
- Provide Stripe publishable key from environment

## Configuration Files

### Backend

- **File**: `STRIBEproject/appsettings.json`
- Add `ConnectionStrings` section with SQL Server connection string
- Stripe keys already configured

### Frontend

- **File**: `frontend/src/environments/environment.ts`
- `apiUrl`: Backend API URL (e.g., `https://localhost:5001`)
- `stripePublishableKey`: Stripe publishable key from appsettings.json

## Testing Flow