import React, { useState } from 'react';
import { Ticket, CreditCard, Loader2, CheckCircle2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Event } from '../types';

interface TicketBookingProps {
  event: Event;
  onSuccess?: () => void;
  onClose?: () => void;
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: {
        key: string;
        email: string;
        amount: number;
        ref: string;
        currency: string;
        onClose: () => void;
        callback: (response: { reference: string }) => void;
      }) => { openIframe: () => void };
    };
  }
}

const TicketBooking: React.FC<TicketBookingProps> = ({ event, onSuccess, onClose }) => {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState<'selection' | 'processing' | 'success'>('selection');
  const [confirmedTicket, setConfirmedTicket] = useState<any>(null);

  const isFree = !event.ticket_price || Number(event.ticket_price) === 0;
  const totalPrice = Number(event.ticket_price || 0) * quantity;
  const available = event.max_attendees - event.current_attendees;

  const handlePayment = async () => {
    setStep('processing');
    try {
      const data = await paymentApi.initiate(event.id, quantity);

      // Free event — already confirmed
      if (data.free) {
        setConfirmedTicket(data.ticket);
        setStep('success');
        toast.success('RSVP confirmed!');
        onSuccess?.();
        return;
      }

      // Paid event — lazy-load Paystack then launch popup
      try {
        await (window as any).__loadPaystack?.();
      } catch {
        // Paystack script failed to load — fall back to redirect
      }

      if (!window.PaystackPop) {
        // Fallback: redirect to authorization URL
        window.open(data.authorization_url, '_blank');
        // Poll for verification
        await pollVerification(data.reference);
        return;
      }

      const handler = window.PaystackPop.setup({
        key:      data.public_key,
        email:    user?.email ?? '',
        amount:   data.amount * 100, // kobo
        ref:      data.reference,
        currency: 'NGN',
        onClose: () => {
          setStep('selection');
          toast('Payment cancelled');
        },
        callback: async (response) => {
          await verifyPayment(response.reference);
        },
      });
      handler.openIframe();
    } catch (err: any) {
      setStep('selection');
      toast.error(err?.response?.data?.message || 'Failed to initiate payment');
    }
  };

  const verifyPayment = async (reference: string) => {
    try {
      const result = await paymentApi.verify(reference);
      setConfirmedTicket(result.ticket);
      setStep('success');
      toast.success('Payment confirmed!');
      onSuccess?.();
    } catch {
      setStep('selection');
      toast.error('Payment verification failed. Contact support with your reference.');
    }
  };

  const pollVerification = async (reference: string) => {
    // Poll every 3s for up to 60s (for redirect flow)
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 3000));
      try {
        const result = await paymentApi.verify(reference);
        setConfirmedTicket(result.ticket);
        setStep('success');
        toast.success('Payment confirmed!');
        onSuccess?.();
        return;
      } catch { /* keep polling */ }
    }
    setStep('selection');
    toast.error('Payment not confirmed. Please check your tickets page.');
  };

  if (step === 'success') {
    return (
      <div className="bg-white p-8 rounded-2xl text-center space-y-4">
        <div className="flex justify-center">
          <div className="p-4 bg-green-100 rounded-full">
            <CheckCircle2 size={48} className="text-green-600" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900">
          {isFree ? 'RSVP Confirmed!' : 'Payment Confirmed!'}
        </h3>
        <p className="text-gray-600">
          Your {quantity} ticket{quantity > 1 ? 's' : ''} for <strong>{event.title}</strong> {isFree ? 'are reserved' : 'have been purchased'}.
        </p>
        {confirmedTicket && (
          <div className="bg-gray-50 rounded-xl p-4 text-left text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Ticket ID</span>
              <span className="font-bold">#{confirmedTicket.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Quantity</span>
              <span className="font-bold">{confirmedTicket.quantity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Paid</span>
              <span className="font-bold text-green-600">
                {isFree ? 'Free' : `₦${Number(confirmedTicket.total_price).toLocaleString()}`}
              </span>
            </div>
          </div>
        )}
        <button
          onClick={() => { setStep('selection'); onClose?.(); }}
          className="w-full bg-black text-white font-bold py-3 rounded-xl hover:bg-gray-800 transition-all"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-yellow-500 p-5 text-black flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Ticket size={20} />
          <h3 className="text-lg font-bold">{isFree ? 'RSVP' : 'Buy Tickets'}</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1 hover:bg-yellow-400 rounded-lg transition-colors">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="p-6 space-y-5">
        <p className="text-sm text-gray-600 font-medium">{event.title}</p>

        {/* Quantity selector */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div>
            <p className="text-sm font-semibold text-gray-700">Quantity</p>
            <p className="text-xs text-gray-400">{available} available</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center font-bold hover:border-yellow-500 transition-colors text-lg"
            >−</button>
            <span className="font-black text-xl w-6 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(q => Math.min(Math.min(10, available), q + 1))}
              className="w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center font-bold hover:border-yellow-500 transition-colors text-lg"
            >+</button>
          </div>
        </div>

        {/* Price breakdown */}
        <div className="space-y-2 text-sm">
          {!isFree && (
            <div className="flex justify-between text-gray-500">
              <span>₦{Number(event.ticket_price).toLocaleString()} × {quantity}</span>
              <span>₦{totalPrice.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between font-black text-lg text-gray-900 pt-2 border-t border-gray-100">
            <span>Total</span>
            <span className="text-yellow-600">{isFree ? 'Free' : `₦${totalPrice.toLocaleString()}`}</span>
          </div>
        </div>

        {/* CTA */}
        <button
          disabled={step === 'processing' || available <= 0}
          onClick={handlePayment}
          className="w-full bg-black text-white font-bold py-4 rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
        >
          {step === 'processing'
            ? <><Loader2 size={20} className="animate-spin" /> Processing...</>
            : isFree
              ? <><Ticket size={20} /> Confirm RSVP</>
              : <><CreditCard size={20} /> Pay ₦{totalPrice.toLocaleString()}</>
          }
        </button>

        {!isFree && (
          <p className="text-xs text-gray-400 text-center">
            Secured by Paystack · SSL encrypted
          </p>
        )}
      </div>
    </div>
  );
};

export default TicketBooking;
