import Stripe from 'stripe';

const secretKey = process.env.STRIPE_SECRET_KEY;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

export const stripe =
  secretKey && secretKey !== 'sk_test_...'
    ? new Stripe(secretKey, { apiVersion: '2025-02-24.acacia' })
    : null;

export interface CheckoutItem {
  bookId: string;
  title: string;
  price: number;
  coverUrl?: string | null;
}

export async function createCheckoutSession(
  items: CheckoutItem[],
  orderId: string,
  buyerEmail: string
): Promise<string> {
  if (!stripe) {
    return `${frontendUrl}/dashboard/orders?mock_checkout=${orderId}`;
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: buyerEmail,
    line_items: items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.title,
          images: item.coverUrl ? [item.coverUrl] : undefined,
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: 1,
    })),
    metadata: { orderId },
    success_url: `${frontendUrl}/dashboard/orders?success=true&orderId=${orderId}`,
    cancel_url: `${frontendUrl}/cart?cancelled=true`,
  });

  return session.url!;
}

export function constructWebhookEvent(body: Buffer, signature: string) {
  if (!stripe) {
    throw new Error('Stripe not configured');
  }
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
  return stripe.webhooks.constructEvent(body, signature, webhookSecret);
}
