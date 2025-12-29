export interface CreatePaymentIntentRequest {
  productIds: number[];
  quantities: number[];
}

export interface CreatePaymentIntentResponse {
  clientSecret: string;
  orderId: number;
}

