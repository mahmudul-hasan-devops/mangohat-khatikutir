import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import StatusBadge from './StatusBadge';
import StatusDropdown from './StatusDropdown';
import adminService from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ALLOWED_TRANSITIONS } from '../../utils/constants';

const OrderDetailModal = ({ order, onClose, onUpdate }) => {
  const [currentOrder, setCurrentOrder] = useState(order);
  const [adminNotes, setAdminNotes] = useState(order?.admin_notes || '');
  const [newStatus, setNewStatus] = useState(order?.status || 'pending');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCurrentOrder(order);
    setAdminNotes(order?.admin_notes || '');
    setNewStatus(order?.status || 'pending');
  }, [order]);

  if (!currentOrder) return null;

  const allowedNext = ALLOWED_TRANSITIONS[currentOrder.status] || [];
  const canChangeStatus = allowedNext.length > 0;

  const handleVerifyPayment = async () => {
    if (currentOrder.payment_verified) {
      toast.info('পেমেন্ট ইতিমধ্যে যাচাইকৃত');
      return;
    }

    setLoading(true);
    try {
      const updated = await adminService.verifyPayment(currentOrder.id, adminNotes);
      setCurrentOrder(updated);
      setNewStatus(updated.status);
      toast.success('✅ পেমেন্ট সফলভাবে যাচাই হয়েছে');
      onUpdate();
    } catch (err) {
      toast.error('পেমেন্ট যাচাই ব্যর্থ');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (newStatus === currentOrder.status && adminNotes === currentOrder.admin_notes) {
      toast.info('কোনো পরিবর্তন নেই');
      return;
    }

    setLoading(true);
    try {
      const updated = await adminService.updateOrderStatus(
        currentOrder.id,
        newStatus,
        adminNotes
      );
      setCurrentOrder(updated);
      toast.success('স্ট্যাটাস আপডেট হয়েছে');
      onUpdate();
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'আপডেট ব্যর্থ';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full my-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-800">অর্ডার বিস্তারিত</h3>
            <p className="text-sm text-gray-500 font-mono">{currentOrder.order_number}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-3xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-4">
          <section>
            <h4 className="font-bold text-gray-700 mb-2">👤 কাস্টমার তথ্য</h4>
            <div className="bg-gray-50 p-3 rounded-lg space-y-1 text-sm">
              <p><strong>নাম:</strong> {currentOrder.customer_name}</p>
              <p><strong>ফোন:</strong> {currentOrder.customer_phone}</p>
              <p><strong>ঠিকানা:</strong> {currentOrder.delivery_address}</p>
            </div>
          </section>

          <section>
            <h4 className="font-bold text-gray-700 mb-2">📦 অর্ডার তথ্য</h4>
            <div className="bg-gray-50 p-3 rounded-lg space-y-1 text-sm">
              <p><strong>ওজন:</strong> {currentOrder.weight_kg} kg</p>
              <p><strong>আমের মূল্য:</strong> {formatCurrency(currentOrder.product_price)}</p>
              <p><strong>ডেলিভারি চার্জ:</strong> {formatCurrency(currentOrder.delivery_charge)}</p>
              <p className="text-lg font-bold pt-1 border-t">
                <strong>মোট:</strong> {formatCurrency(currentOrder.grand_total)}
              </p>
            </div>
          </section>

          <section>
            <h4 className="font-bold text-gray-700 mb-2">💰 পেমেন্ট তথ্য</h4>
            <div className="bg-yellow-50 p-3 rounded-lg space-y-1 text-sm">
              <p><strong>সেন্ডার নম্বর:</strong> {currentOrder.sender_number}</p>
              <p>
                <strong>স্ট্যাটাস:</strong>{' '}
                {currentOrder.payment_verified ? (
                  <span className="text-green-700 font-semibold">✓ যাচাইকৃত</span>
                ) : (
                  <span className="text-red-600 font-semibold">✗ অযাচাইকৃত</span>
                )}
              </p>

              {currentOrder.payment_verified && (
                <>
                  <p><strong>যাচাইকারী:</strong> {currentOrder.payment_verified_by?.username || '-'}</p>
                  <p><strong>যাচাই সময়:</strong> {formatDate(currentOrder.payment_verified_at)}</p>
                </>
              )}

              {!currentOrder.payment_verified && (
                <button
                  onClick={handleVerifyPayment}
                  disabled={loading}
                  className="mt-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
                >
                  {loading ? 'যাচাই হচ্ছে...' : '✅ পেমেন্ট যাচাই করুন'}
                </button>
              )}
            </div>
          </section>

          <section>
            <h4 className="font-bold text-gray-700 mb-2">🔄 স্ট্যাটাস আপডেট</h4>
            <div className="bg-gray-50 p-3 rounded-lg space-y-2">
              <div className="flex items-center gap-2">
                <span>বর্তমান:</span>
                <StatusBadge status={currentOrder.status} />
              </div>

              {canChangeStatus ? (
                <div>
                  <label className="block text-sm font-semibold mb-1">নতুন স্ট্যাটাস:</label>
                  <StatusDropdown
                    currentStatus={currentOrder.status}
                    value={newStatus}
                    onChange={setNewStatus}
                  />
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  এই স্ট্যাটাস থেকে আর পরিবর্তন করা যাবে না।
                </p>
              )}
            </div>
          </section>

          <section>
            <h4 className="font-bold text-gray-700 mb-2">📝 অ্যাডমিন নোট</h4>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows="3"
              maxLength={500}
              className="input-field"
              placeholder="অভ্যন্তরীণ নোট..."
            />
            <p className="text-xs text-gray-500 mt-1">{adminNotes.length}/500</p>
          </section>

          <section className="text-xs text-gray-500 border-t pt-3">
            <p>তৈরি: {formatDate(currentOrder.created_at)}</p>
            <p>আপডেট: {formatDate(currentOrder.updated_at)}</p>
          </section>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-4 flex flex-wrap justify-end gap-2">
          <button onClick={onClose} className="btn-secondary">বন্ধ করুন</button>
          <button onClick={handleStatusUpdate} disabled={loading} className="btn-primary">
            {loading ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailModal;
