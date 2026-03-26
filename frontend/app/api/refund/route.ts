import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  try {
    // Check for Stripe secret key
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Configuration Stripe manquante. Veuillez configurer STRIPE_SECRET_KEY dans .env.local' },
        { status: 500 }
      );
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const { paymentIntentId, amount, reason } = await request.json();

    if (!paymentIntentId) {
      return NextResponse.json(
        { error: 'Payment Intent ID is required' },
        { status: 400 }
      );
    }

    // Create the refund
    const refundParams: Stripe.RefundCreateParams = {
      payment_intent: paymentIntentId,
      reason: reason || 'requested_by_customer',
    };

    // If amount is specified, do a partial refund
    if (amount) {
      refundParams.amount = Math.round(amount * 100); // Convert to cents
    }

    const refund = await stripe.refunds.create(refundParams);

    return NextResponse.json({
      success: true,
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        status: refund.status,
        created: refund.created,
      },
    });
  } catch (error: any) {
    console.error('Refund error:', error);

    // Handle specific Stripe errors
    if (error.type === 'StripeCardError') {
      return NextResponse.json(
        { error: 'Le remboursement a été refusé.' },
        { status: 400 }
      );
    }

    if (error.type === 'StripeInvalidRequestError') {
      if (error.message.includes('already been refunded')) {
        return NextResponse.json(
          { error: 'Cette commande a déjà été remboursée.' },
          { status: 400 }
        );
      }
      if (error.message.includes('greater than')) {
        return NextResponse.json(
          { error: 'Le montant du remboursement dépasse le montant disponible.' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: error.message || 'Une erreur est survenue lors du remboursement.' },
      { status: 500 }
    );
  }
}
