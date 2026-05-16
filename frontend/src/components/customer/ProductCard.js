import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const fallbackProduct = {
  name: 'Premium Rajshahi Mango',
  price_per_kg: '110.00',
  description:
    'রাজশাহীর বাগান থেকে সংগ্রহ করা প্রিমিয়াম মানের খাঁটি আম। প্রাকৃতিকভাবে পাকা, ফ্রেশ এবং নিরাপদ।',
  image: null,
};

const ProductCard = () => {
  const [product, setProduct] = useState(fallbackProduct);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchProduct = async () => {
      try {
        const response = await api.get('/products/');
        const firstProduct = response.data?.results?.[0];
        if (mounted && firstProduct) {
          setProduct(firstProduct);
        }
      } catch (error) {
        // keep fallback product silently
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="py-10 bg-white">
      <div className="max-w-container mx-auto px-4">
        <div className="card grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex justify-center">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full max-w-md h-72 object-cover rounded-xl shadow"
              />
            ) : (
              <div className="w-full max-w-md h-72 rounded-xl bg-gradient-to-br from-mango-200 to-mango-400 flex items-center justify-center shadow">
                <span className="text-8xl">🥭</span>
              </div>
            )}
          </div>

          <div>
            <div className="inline-block px-3 py-1 rounded-full bg-mango-100 text-mango-800 text-sm font-semibold mb-3">
              {loading ? 'লোড হচ্ছে...' : 'প্রিমিয়াম প্রোডাক্ট'}
            </div>

            <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
              {product.name}
            </h3>

            <p className="text-gray-600 leading-7 mb-4">
              {product.description}
            </p>

            <div className="bg-mango-50 border border-mango-200 rounded-xl p-4">
              <div className="text-sm text-gray-500 mb-1">প্রতি কেজি মূল্য</div>
              <div className="text-3xl font-bold text-mango-700">
                {formatCurrency(product.price_per_kg)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="font-semibold text-gray-800">✅ নিরাপদ</div>
                <div className="text-gray-600">কোনো ফরমালিন নয়</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="font-semibold text-gray-800">🚚 দ্রুত</div>
                <div className="text-gray-600">দ্রুত হোম ডেলিভারি</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductCard;
