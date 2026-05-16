export const validators = {
  customerName: (value) => {
    if (!value || !value.trim()) return 'দয়া করে আপনার নাম লিখুন';
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      return 'নাম ২-৫০ অক্ষরের মধ্যে হতে হবে';
    }
    if (!/^[\u0980-\u09FFa-zA-Z\s.]+$/.test(trimmed)) {
      return 'নামে শুধু অক্ষর ও স্পেস ব্যবহার করুন';
    }
    return true;
  },
  phone: (value) => {
    if (!value) return 'মোবাইল নম্বর দিন';
    const cleaned = value.replace(/\D/g, '');
    if (!/^01[3-9]\d{8}$/.test(cleaned)) {
      return 'সঠিক মোবাইল নম্বর দিন (০১XXXXXXXXX)';
    }
    return true;
  },
  address: (value) => {
    if (!value || !value.trim()) return 'সম্পূর্ণ ঠিকানা দিন';
    const trimmed = value.trim();
    if (trimmed.length < 10 || trimmed.length > 500) {
      return 'ঠিকানা অন্তত ১০ অক্ষর হতে হবে';
    }
    return true;
  },
  senderNumber: (value) => {
    if (!value) return 'যে নম্বর থেকে টাকা পাঠিয়েছেন সেটি দিন';
    const cleaned = value.replace(/\D/g, '');
    if (!/^01[3-9]\d{8}$/.test(cleaned)) {
      return 'সঠিক মোবাইল নম্বর দিন (০১XXXXXXXXX)';
    }
    return true;
  },
};
