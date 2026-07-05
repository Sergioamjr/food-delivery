import { BaseEvent } from ".";

export interface PaymentConfirmedEvent extends BaseEvent {
  type: "payment.confirmed";
  payload: {
    orderId: string;
    customerId: string;
    amount: number;
    transactionId: string;
  };
}

export interface PaymentFailedEvent extends BaseEvent {
  type: "payment.failed";
  payload: {
    orderId: string;
    customerId: string;
    reason: string;
  };
}
