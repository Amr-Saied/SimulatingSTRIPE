import {
  Component,
  OnInit,
  OnDestroy,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  loadStripe,
  Stripe,
  StripeElements,
  StripeCardElement,
} from '@stripe/stripe-js';
import { firstValueFrom } from 'rxjs';
import { CartService } from '../../services/cart.service';
import { PaymentService } from '../../services/payment.service';
import { environment } from '../../../environments/environment';
import { CartItem } from '../../interfaces/cart-item.interface';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  totalAmount = 0;
  loading = false;
  processing = false;
  errorMessage = '';
  successMessage = '';

  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private cardElement: StripeCardElement | null = null;
  private clientSecret = '';
  private orderId: number = 0;

  constructor(
    private cartService: CartService,
    private paymentService: PaymentService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.cartItems = this.cartService.getCartItems();
    this.totalAmount = this.cartService.getTotalAmount();

    if (this.cartItems.length === 0) {
      this.router.navigate(['/']);
      return;
    }

    await this.initializeStripe();
    await this.createPaymentIntent();
  }

  ngOnDestroy(): void {
    if (this.cardElement) {
      this.cardElement.unmount();
    }
  }

  private async initializeStripe(): Promise<void> {
    this.stripe = await loadStripe(environment.stripePublishableKey);
    if (!this.stripe) {
      this.errorMessage = 'Failed to load Stripe. Please refresh the page.';
      return;
    }
  }

  private async createPaymentIntent(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    const productIds = this.cartItems.map((item) => item.product.id);
    const quantities = this.cartItems.map((item) => item.quantity);

    try {
      const response = await firstValueFrom(
        this.paymentService.createPaymentIntent({
          productIds,
          quantities,
        })
      );

      if (response) {
        this.clientSecret = response.clientSecret;
        this.orderId = response.orderId; // Store orderId to update status later
        this.loading = false; // Set loading to false BEFORE mounting Stripe
        await this.setupStripeElements(); // Now the form will be rendered
      }
    } catch (error: any) {
      this.errorMessage =
        error?.error?.message ||
        'Failed to create payment intent. Please try again.';
      console.error('Error creating payment intent:', error);
      this.loading = false;
    }
  }

  private async setupStripeElements(): Promise<void> {
    if (!this.stripe || !this.clientSecret) {
      return;
    }

    this.elements = this.stripe.elements({ clientSecret: this.clientSecret });
    this.cardElement = this.elements.create('card');

    // Wait for Angular to render the DOM element
    await new Promise<void>((resolve) => {
      const checkElement = () => {
        const element = document.getElementById('card-element');
        if (element) {
          this.cardElement!.mount('#card-element');
          resolve();
        } else {
          // Retry after a short delay
          setTimeout(checkElement, 50);
        }
      };
      checkElement();
    });

    this.cardElement.on('change', (event) => {
      const displayError = document.getElementById('card-errors');
      if (displayError) {
        if (event.error) {
          displayError.textContent = event.error.message;
        } else {
          displayError.textContent = '';
        }
      }
    });
  }

  async handleSubmit(event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation(); // Prevent event bubbling

    console.log('Form submit handler called'); // Debug log

    if (!this.stripe || !this.elements || !this.clientSecret) {
      this.errorMessage = 'Stripe is not initialized. Please refresh the page.';
      console.error('Stripe not initialized', {
        stripe: !!this.stripe,
        elements: !!this.elements,
        clientSecret: !!this.clientSecret,
      });
      return;
    }

    this.processing = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      console.log('Calling Stripe confirmCardPayment...');

      // Use confirmCardPayment for Card Element (not Payment Element)
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(
        this.clientSecret,
        {
          payment_method: {
            card: this.cardElement!,
          },
        }
      );

      console.log('Stripe confirmCardPayment result:', {
        error,
        paymentIntent,
      });

      if (error) {
        // Update order status to Failed
        if (this.orderId > 0) {
          try {
            await firstValueFrom(
              this.paymentService.updateOrderStatus(this.orderId, 'Failed')
            );
            console.log('Order status updated to Failed');
          } catch (updateError) {
            console.error(
              'Failed to update order status to Failed:',
              updateError
            );
          }
        }

        this.errorMessage =
          error.message || 'Payment failed. Please try again.';
        this.processing = false;
        console.error('Payment error:', error);
      } else if (paymentIntent) {
        // Check payment status
        if (paymentIntent.status === 'succeeded') {
          // Update order status to Completed
          if (this.orderId > 0) {
            try {
              await firstValueFrom(
                this.paymentService.updateOrderStatus(this.orderId, 'Completed')
              );
              console.log('Order status updated to Completed');
            } catch (updateError) {
              console.error(
                'Failed to update order status to Completed:',
                updateError
              );
              // Don't fail the payment flow if status update fails
            }
          }

          this.successMessage =
            'Payment successful! Your order has been processed.';
          this.cartService.clearCart();
          console.log('Payment succeeded!');
          setTimeout(() => {
            this.router.navigate(['/']);
          }, 3000);
        } else if (paymentIntent.status === 'requires_action') {
          // 3D Secure or other action required
          this.errorMessage =
            'Additional authentication required. Please complete the verification.';
          this.processing = false;
        } else {
          this.errorMessage = `Payment status: ${paymentIntent.status}. Please try again.`;
          this.processing = false;
        }
      } else {
        this.errorMessage = 'Unexpected response from payment processor.';
        this.processing = false;
      }
    } catch (error: any) {
      console.error('Payment exception:', error);
      this.errorMessage =
        error?.message || 'An error occurred. Please try again.';
      this.processing = false;
    }
  }
}
