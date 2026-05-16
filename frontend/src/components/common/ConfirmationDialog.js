import React from 'react';

const ConfirmationDialog = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'নিশ্চিত', cancelText = 'বাতিল' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="btn-secondary">{cancelText}</button>
          <button onClick={onConfirm} className="btn-primary">{confirmText}</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationDialog;
