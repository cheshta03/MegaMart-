import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CheckCircle2, Circle, Package, Search, Truck } from 'lucide-react';
import type { Order, TrackingSummary } from '../types.ts';
import { formatCurrencyPrecise } from '../data/catalog.ts';
import {
  db,
  handleFirestoreError,
  OperationType,
  parseFriendlyError,
} from '../lib/firebase.ts';

interface OrderTrackingViewProps {
  user: User | null;
  initialOrderNumber?: string;
  onSignIn: () => Promise<User | null>;
}

export function OrderTrackingView({
  user,
  initialOrderNumber = '',
  onSignIn,
}: OrderTrackingViewProps) {
  const [lookupInput, setLookupInput] = useState(initialOrderNumber);
  const [tracking, setTracking] = useState<TrackingSummary | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const performLookup = async (rawOrderNumber: string) => {
    const clean = rawOrderNumber.trim().toUpperCase();
    if (!clean) return;
    setLookupError('');
    setLookupLoading(true);
    setTracking(null);
    try {
      const snap = await getDoc(doc(db, 'tracking', clean));
      if (!snap.exists()) {
        setLookupError(`No shipment found for ${clean}. Double-check your order number from your confirmation receipt.`);
        return;
      }
      setTracking(snap.data() as TrackingSummary);
    } catch (err) {
      setLookupError(parseFriendlyError(err));
    } finally {
      setLookupLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      setLookupInput(initialOrderNumber);
      void performLookup(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const loadMyOrders = async () => {
    if (!user) {
      setMyOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', user.uid),
        limit(25),
      );
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Order, 'id'>),
      }));
      rows.sort((a, b) => b.orderNumber.localeCompare(a.orderNumber));
      setMyOrders(rows);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      } catch (wrapped) {
        setOrdersError(parseFriendlyError(wrapped));
      }
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    void loadMyOrders();
  }, [user?.uid]);

  const handleCancelOrder = async (order: Order) => {
    if (!user) return;
    setCancellingId(order.id);
    setOrdersError('');
    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', order.id);
      const trackingRef = doc(db, 'tracking', order.orderNumber);

      batch.update(orderRef, {
        status: 'Cancelled',
        updatedAt: serverTimestamp(),
      });

      const trackSnap = await getDoc(trackingRef);
      if (trackSnap.exists()) {
        const currentTimeline = ((trackSnap.data() as TrackingSummary).timeline || []).slice(0, 7);
        const updatedTimeline = [
          ...currentTimeline,
          {
            status: 'Cancelled',
            label: 'Order cancelled by customer',
            location: 'MegaMart Support',
            timestamp: new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }),
            completed: true,
          },
        ];
        batch.update(trackingRef, {
          status: 'Cancelled',
          timeline: updatedTimeline,
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      await loadMyOrders();
      if (tracking?.orderNumber === order.orderNumber) {
        await performLookup(order.orderNumber);
      }
    } catch (err) {
      setOrdersError(parseFriendlyError(err));
    } finally {
      setCancellingId(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(lookupInput);
  };

  return (
    <section className="mx-auto max-w-[1040px] px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Order Tracking</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-zinc-950 text-balance sm:text-4xl dark:text-zinc-50">
          Follow your shipment in real time.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Enter your MegaMart order number (for example, <span className="font-mono">KVA-A1B2C3D4</span>) to view carrier milestones without exposing personal address data.
        </p>
      </div>

      {/* Exact Lookup Form */}
      <form onSubmit={handleSubmit} className="mt-8 flex max-w-xl gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
            placeholder="KVA-XXXXXXXX"
            className="h-11 w-full rounded-md border border-zinc-300 bg-white pr-4 pl-10 font-mono text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:bg-[#131316] dark:text-zinc-50 dark:focus:border-blue-400"
          />
        </div>
        <button
          type="submit"
          disabled={lookupLoading}
          className="h-11 rounded-md bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          {lookupLoading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {lookupError && (
        <div className="mt-6 max-w-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          {lookupError}
        </div>
      )}

      {/* Tracking Timeline Result */}
      {tracking && (
        <div className="mt-10 border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-[#131316]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {tracking.orderNumber} · {tracking.itemCount} {tracking.itemCount === 1 ? 'item' : 'items'}
              </p>
              <h2 className="font-display mt-1 text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                {tracking.status === 'Cancelled'
                  ? 'Order Cancelled'
                  : tracking.status === 'Delivered'
                    ? 'Delivered'
                    : `${tracking.status} — Estimated ${tracking.estimatedDelivery}`}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" />
                {tracking.carrier}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{tracking.trackingNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{tracking.destinationCity}</span>
            </div>
          </div>

          <ol className="mt-6 space-y-5">
            {tracking.timeline.map((milestone, idx) => (
              <li key={`${milestone.status}-${idx}`} className="flex items-start gap-4">
                <div className="mt-0.5 shrink-0">
                  {milestone.completed ? (
                    <CheckCircle2
                      className={`h-5 w-5 ${
                        milestone.status === 'Cancelled'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    />
                  ) : (
                    <Circle className="h-5 w-5 text-zinc-300 dark:text-zinc-700" />
                  )}
                </div>
                <div className="flex flex-1 flex-wrap items-baseline justify-between gap-2 border-b border-zinc-100 pb-4 last:border-b-0 last:pb-0 dark:border-zinc-800/80">
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        milestone.completed
                          ? 'text-zinc-950 dark:text-zinc-50'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {milestone.label}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {milestone.location}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    {milestone.timestamp}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Signed-in Customer Order History */}
      <div className="mt-16 border-t border-zinc-200 pt-10 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            Your Order History
          </h2>
          {!user && (
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="rounded-md border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Sign in with Google
            </button>
          )}
        </div>

        {ordersError && (
          <div className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {ordersError}
          </div>
        )}

        {!user ? (
          <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
            Sign in to view all receipts, payment verification codes, and manage active orders.
          </p>
        ) : ordersLoading ? (
          <div className="mt-6 space-y-3">
            {[1, 2].map((n) => (
              <div key={n} className="h-20 animate-pulse bg-zinc-200/60 dark:bg-zinc-800/50" />
            ))}
          </div>
        ) : myOrders.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center border border-dashed border-zinc-300 py-12 text-center dark:border-zinc-800">
            <Package className="h-6 w-6 text-zinc-400" />
            <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No orders placed yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Completed purchases will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#131316]">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-zinc-200 bg-[#F7F7F5] text-zinc-500 dark:border-zinc-800 dark:bg-[#17171B] dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
                {myOrders.map((order) => {
                  const canCancel = order.status === 'Confirmed' || order.status === 'Processing';
                  return (
                    <tr key={order.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40">
                      <td className="px-4 py-3.5 font-mono text-zinc-950 dark:text-zinc-50">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-300">
                        {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-zinc-500 dark:text-zinc-400">
                        {order.paymentSummary}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-900 dark:text-zinc-100">
                        {order.status}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
                        {formatCurrencyPrecise(order.totalCents)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setLookupInput(order.orderNumber);
                              void performLookup(order.orderNumber);
                            }}
                            className="font-medium text-blue-700 hover:underline dark:text-blue-400"
                          >
                            Track
                          </button>
                          {canCancel && (
                            <button
                              type="button"
                              disabled={cancellingId === order.id}
                              onClick={() => void handleCancelOrder(order)}
                              className="text-zinc-500 hover:text-red-600 disabled:opacity-40 dark:hover:text-red-400"
                            >
                              {cancellingId === order.id ? 'Cancelling...' : 'Cancel'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
