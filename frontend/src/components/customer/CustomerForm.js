import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import orderService from '../../services/orderService';
import { validators } from '../../utils/validators';
import PaymentNotice from './PaymentNotice';

const CustomerForm = ({ weight, onSuccess }) => {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm({ mode: 'onChange' });

  const onSubmit = async (data) => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const payload = {
        customer_name: data.customer_name.trim(),
        customer_phone: data.customer_phone.replace(/\D/g, ''),
        delivery_address: data.delivery_address.trim(),
        sender_number: data.sender_number.replace(/\D/g, ''),
        weight_kg: weight,
      };
      const result = await orderService.createOrder(payload);
      toast.success(`✅ অর্ডার সফল! অর্ডার নম্বর: ${result.order_number}`);
      reset();
      onSuccess(result);
    } catch (err) {
      const details = err.response?.data?.error?.details;
      if (details && typeof details === 'object') {
        Object.entries(details).forEach(([field, msg]) => {
          if (Array.isArray(msg)) toast.error(`${field}: ${msg[0]}`);
        });
      } else {
        toast.error('অর্ডার ব্যর্থ। আবার চেষ্টা করুন।');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h4 className="text-xl font-bold text-gray-800 mb-4">📝 আপনার তথ্য দিন</h4>
      <PaymentNotice />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            আপনার নাম <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="যেমন: মোহাম্মদ রহিম"
            {...register('customer_name', { validate: validators.customerName })}
          />
          {errors.customer_name && (
            <p className="text-red-500 text-sm mt-1">{errors.customer_name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            আপনার মোবাইল নম্বর <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            className="input-field"
            placeholder="01XXXXXXXXX"
            maxLength={11}
            {...register('customer_phone', { validate: validators.phone })}
          />
          {errors.customer_phone && (
            <p className="text-red-500 text-sm mt-1">{errors.customer_phone.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            সম্পূর্ণ ঠিকানা <span className="text-red-500">*</span>
          </label>
          <textarea
            className="input-field"
            rows="3"
            placeholder="বাড়ি, রোড, এরিয়া, থানা, জেলা"
            {...register('delivery_address', { validate: validators.address })}
          />
          {errors.delivery_address && (
            <p className="text-red-500 text-sm mt-1">{errors.delivery_address.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            যে নম্বর থেকে ১৫০৳ পাঠিয়েছেন <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            className="input-field"
            placeholder="01XXXXXXXXX"
            maxLength={11}
            {...register('sender_number', { validate: validators.senderNumber })}
          />
          {errors.sender_number && (
            <p className="text-red-500 text-sm mt-1">{errors.sender_number.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={!isValid || submitting}
          className="btn-primary w-full text-lg"
        >
          {submitting ? 'অর্ডার পাঠানো হচ্ছে...' : '✅ অর্ডার কনফার্ম করুন'}
        </button>
      </form>
    </div>
  );
};

export default CustomerForm;
