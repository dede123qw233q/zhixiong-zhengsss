import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Order, OrderStatus } from '../types';
import { Search, Filter, Truck, ArrowLeft, RefreshCw, Plus, CreditCard, ChevronRight, X, AlertCircle } from 'lucide-react';

export const OrdersCenter: React.FC = () => {
  const { orders, createOrder, shipOrder, refundOrder, products } = useAppState();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchVal, setSearchVal] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  
  // Create state
  const [isCreating, setIsCreating] = useState(false);
  const [draftCustName, setDraftCustName] = useState('');
  const [draftCustEmail, setDraftCustEmail] = useState('');
  const [draftAddress, setDraftAddress] = useState('');
  const [draftSelectedProdId, setDraftSelectedProdId] = useState('');
  const [draftQty, setDraftQty] = useState(1);
  const [draftNotes, setDraftNotes] = useState('');

  // Shipping action state
  const [shipTracking, setShipTracking] = useState('');
  const [isShippingOpen, setIsShippingOpen] = useState(false);

  // Refund action state
  const [refundAmount, setRefundAmount] = useState(0);
  const [isRefundOpen, setIsRefundOpen] = useState(false);

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(searchVal.toLowerCase()) || 
                          o.customerName.toLowerCase().includes(searchVal.toLowerCase()) ||
                          o.customerEmail.toLowerCase().includes(searchVal.toLowerCase());
    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCustName || !draftCustEmail || !draftSelectedProdId) {
      alert('Please fill out all required fields');
      return;
    }

    const prod = products.find(p => p.id === draftSelectedProdId);
    if (!prod) return;

    createOrder({
      customerName: draftCustName,
      customerEmail: draftCustEmail,
      items: [
        {
          productId: prod.id,
          title: prod.title,
          quantity: Number(draftQty),
          price: prod.price,
          image: prod.images[0] || 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=150'
        }
      ],
      shippingAddress: {
        address: draftAddress || 'Default Office Address',
        city: 'Shanghai',
        country: 'China',
        postalCode: '200000'
      },
      paymentStatus: 'unpaid',
      shippingStatus: 'unshipped',
      status: 'unpaid',
      shipping: 15,
      subtotal: prod.price * Number(draftQty),
      tax: Math.round(prod.price * Number(draftQty) * 0.08),
      total: prod.price * Number(draftQty) + 15,
      notes: draftNotes
    });

    // Reset drafts
    setDraftCustName('');
    setDraftCustEmail('');
    setDraftAddress('');
    setDraftQty(1);
    setDraftNotes('');
    setIsCreating(false);
  };

  const handleShipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !shipTracking) return;
    shipOrder(selectedOrder.id, shipTracking);
    // update current model
    setSelectedOrder(prev => prev ? {
      ...prev,
      shippingStatus: 'shipped',
      status: prev.paymentStatus === 'unpaid' ? 'unpaid' : 'shipped',
      timeline: [
        ...prev.timeline,
        { time: new Date().toISOString().substring(0, 16).replace('T', ' '), event: `Marked Shipped. Tracking: ${shipTracking}`, actor: 'System Operator' }
      ]
    } : null);
    setShipTracking('');
    setIsShippingOpen(false);
  };

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || refundAmount <= 0) return;
    refundOrder(selectedOrder.id, refundAmount, true);
    // update current model
    setSelectedOrder(prev => prev ? {
      ...prev,
      paymentStatus: refundAmount >= prev.total ? 'refunded' : 'partially_refunded',
      status: 'refunded',
      timeline: [
        ...prev.timeline,
        { time: new Date().toISOString().substring(0, 16).replace('T', ' '), event: `Refunded CNY ${refundAmount}`, actor: 'System Operator' }
      ]
    } : null);
    setIsRefundOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* List / Form Toggle Header */}
      <div className="flex justify-between items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Orders & Fulfillment Room</h2>
          <p className="text-slate-400 text-xs mt-0.5">Filter, process shipping tracking numbers, or dispatch credit refunds.</p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          id="btn-trigger-order-draft"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
        >
          {isCreating ? <ArrowLeft className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {isCreating ? 'View Shipments' : 'Draft POS Order'}
        </button>
      </div>

      {isCreating ? (
        /* Create Order Form Panel */
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm max-w-2xl mx-auto">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-500" /> Draft Manually Point-of-Sale Order
          </h3>
          <form onSubmit={handleCreateOrder} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Customer Full Name *</label>
                <input 
                  type="text" 
                  required 
                  value={draftCustName}
                  onChange={e => setDraftCustName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Contact Email Address *</label>
                <input 
                  type="email" 
                  required 
                  value={draftCustEmail}
                  onChange={e => setDraftCustEmail(e.target.value)}
                  placeholder="e.g. john@domain.com"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Select Sales Commodity Product *</label>
              <select 
                value={draftSelectedProdId}
                onChange={e => setDraftSelectedProdId(e.target.value)}
                required
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Choose target --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.title} (Price: ¥{p.price})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Quantity *</label>
                <input 
                  type="number" 
                  min="1" 
                  required
                  value={draftQty}
                  onChange={e => setDraftQty(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Shipping Address</label>
                <input 
                  type="text" 
                  value={draftAddress}
                  onChange={e => setDraftAddress(e.target.value)}
                  placeholder="No. 129 North Tianmu Rd"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Internal Draft Merchant Notes</label>
              <textarea 
                value={draftNotes}
                onChange={e => setDraftNotes(e.target.value)}
                placeholder="Tax receipts required / fragile packing standard needed"
                rows={3}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-sm transition-all"
            >
              Confirm and Dispatch Sale Invoice
            </button>
          </form>
        </div>
      ) : selectedOrder ? (
        /* Order Detail Modal / Panel */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden">
          <div className="bg-slate-50 p-5 border-b border-slate-100 flex justify-between items-center">
            <button 
              onClick={() => setSelectedOrder(null)}
              className="text-slate-500 hover:text-slate-800 flex items-center gap-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Shipments list
            </button>
            <div className="flex gap-2">
              <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                selectedOrder.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                selectedOrder.paymentStatus === 'refunded' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                Payment: {selectedOrder.paymentStatus.toUpperCase()}
              </span>
              <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                selectedOrder.shippingStatus === 'shipped' || selectedOrder.shippingStatus === 'delivered' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-orange-50 text-orange-700 border border-orange-100'
              }`}>
                Logistic: {selectedOrder.shippingStatus.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Items & Address detail */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-800">{selectedOrder.orderNumber}</h3>
                    <p className="text-xs text-slate-400 mt-1">Placed on {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Total Purchase</p>
                    <h4 className="text-xl font-black text-blue-600">¥{selectedOrder.total}</h4>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="border border-slate-100 rounded-xl divide-y divide-slate-50">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="p-4 flex gap-4 items-center">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-12 h-12 object-cover rounded-lg bg-slate-50 shrink-0" 
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-slate-800 truncate">{item.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Quantity: {item.quantity} x price: ¥{item.price}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-slate-800">¥{item.price * item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dynamic Action Buttons */}
              <div className="bg-slate-50 p-4 rounded-xl flex flex-wrap gap-3">
                {selectedOrder.shippingStatus !== 'shipped' && (
                  <button 
                    onClick={() => setIsShippingOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition shadow"
                  >
                    <Truck className="h-4 w-4" /> Trigger Logistics Ship
                  </button>
                )}
                {selectedOrder.paymentStatus !== 'refunded' && (
                  <button 
                    onClick={() => {
                      setRefundAmount(selectedOrder.total);
                      setIsRefundOpen(true);
                    }}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold px-4 py-2 rounded-lg transition"
                  >
                    Issue Finance Refund
                  </button>
                )}
              </div>

              {/* Shipping Submitting Modal Overlay */}
              {isShippingOpen && (
                <div className="border border-blue-100 bg-blue-50/70 p-4 rounded-xl space-y-3 animate-fadeIn">
                  <h4 className="text-xs font-bold text-blue-800 flex items-center gap-1">
                    <Truck className="h-4 w-4" /> Ship Order & Issue Tracking Number
                  </h4>
                  <form onSubmit={handleShipSubmit} className="flex gap-2">
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. SF189390299"
                      value={shipTracking}
                      onChange={e => setShipTracking(e.target.value)}
                      className="text-xs px-3 py-1.5 border border-slate-200 roundedBg bg-white rounded-lg focus:outline-none flex-1 max-w-[240px]"
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg">
                      Fulfill List
                    </button>
                    <button type="button" onClick={() => setIsShippingOpen(false)} className="text-xs text-slate-500 px-2 py-1.5">
                      Cancel
                    </button>
                  </form>
                </div>
              )}

              {/* Refund Submitting Overlay */}
              {isRefundOpen && (
                <div className="border border-rose-100 bg-rose-50/70 p-4 rounded-xl space-y-3 animate-fadeIn">
                  <h4 className="text-xs font-bold text-rose-800">Issue Refund Amount</h4>
                  <form onSubmit={handleRefundSubmit} className="flex gap-2">
                    <input 
                      type="number" 
                      max={selectedOrder.total}
                      required
                      value={refundAmount}
                      onChange={e => setRefundAmount(Number(e.target.value))}
                      className="text-xs px-3 py-1.5 border border-slate-200 bg-white rounded-lg focus:outline-none max-w-[120px]"
                    />
                    <button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg">
                      Refund Now
                    </button>
                    <button type="button" onClick={() => setIsRefundOpen(false)} className="text-xs text-slate-500 px-2 py-1.5">
                      Cancel
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Right 1 Col: Customer Address details & Shipment timelines */}
            <div className="space-y-6">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider">Customer & Delivery Recipient</h4>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-slate-800">{selectedOrder.customerName}</p>
                  <p className="text-xs text-slate-500">{selectedOrder.customerEmail}</p>
                  <p className="text-xs text-slate-600 pt-2 border-t border-slate-200/60 font-medium">
                    {selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.country}
                  </p>
                </div>
              </div>

              {/* Shipping Timeline list */}
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-4">Shipment Worklog Timeline</h4>
                <div className="space-y-4">
                  {selectedOrder.timeline.map((item, idx) => (
                    <div key={idx} className="flex gap-3 text-xs relative">
                      {idx !== selectedOrder.timeline.length - 1 && <span className="absolute left-2 top-4 bottom-0 w-0.5 bg-slate-100"></span>}
                      <div className="h-4.5 w-4.5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{item.event}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{item.time} • Operator: {item.actor}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Orders Shipments List Table */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Filters Panel */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                placeholder="Search orders, clients, email..."
                className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex gap-2 self-stretch sm:self-auto overflow-x-auto min-w-0">
              {(['all', 'unpaid', 'pending', 'shipped', 'refunded'] as const).map(tab => (
                <button 
                  key={tab}
                  onClick={() => setFilterStatus(tab)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition shrink-0 uppercase tracking-wide ${
                    filterStatus === tab ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Table contents */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase text-slate-400 font-bold">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer Recipient</th>
                  <th className="py-3 px-4">Ordered Items</th>
                  <th className="py-3 px-4 text-right">Payment</th>
                  <th className="py-3 px-4">Logistics Status</th>
                  <th className="py-3 px-4 text-right">Invoice Sum</th>
                  <th className="py-3 px-4 text-center">Operation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map(o => (
                    <tr key={o.id} className="hover:bg-slate-50/60 transition duration-150">
                      <td className="py-4 px-4 font-bold text-slate-900 group-hover:text-blue-600">{o.orderNumber}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-800">{o.customerName}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{o.customerEmail}</div>
                      </td>
                      <td className="py-4 px-4 max-w-[220px] truncate">
                        {o.items.map(i => `${i.title} (${i.quantity}x)`).join(', ')}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          o.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' :
                          o.paymentStatus === 'refunded' ? 'bg-amber-50 text-amber-700' :
                          'bg-rose-50 text-rose-700'
                        }`}>
                          {o.paymentStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          o.shippingStatus === 'shipped' || o.shippingStatus === 'delivered' ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'
                        }`}>
                          {o.shippingStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-black text-slate-900">¥{o.total}</td>
                      <td className="py-4 px-4 text-center">
                        <button 
                          onClick={() => setSelectedOrder(o)}
                          id={`btn-open-order-${o.id}`}
                          className="text-blue-600 hover:text-blue-800 font-semibold text-xs flex items-center gap-0.5 mx-auto hover:underline"
                        >
                          Invoice Details <ChevronRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-400">
                      No matching transaction invoices found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
