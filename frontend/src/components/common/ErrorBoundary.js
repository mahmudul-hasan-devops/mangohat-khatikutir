import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-mango-50 p-4">
          <div className="card text-center max-w-md w-full">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              দুঃখিত, কিছু সমস্যা হয়েছে
            </h1>
            <p className="text-gray-600 mb-4">
              {this.state.error?.message || 'অপ্রত্যাশিত একটি ত্রুটি ঘটেছে।'}
            </p>
            <button onClick={this.handleReload} className="btn-primary">
              পেইজ রিলোড করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
