import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiCheckCircle } from 'react-icons/fi';
import './PaymentSuccess.css';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      verifyPayment();
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const verifyPayment = async () => {
    try {
      await axios.post(`/api/orders/verify/${orderId}`);
      toast.success('Payment verified! You now have access to your courses.');
    } catch (error) {
      toast.error('Failed to verify payment');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Verifying payment...</div>;
  }

  return (
    <div className="payment-success-page">
      <div className="success-container">
        <FiCheckCircle size={64} className="success-icon" />
        <h1>Payment Successful!</h1>
        <p>Thank you for your purchase. You now have access to your enrolled courses.</p>
        <div className="success-actions">
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Go to Dashboard
          </button>
          <button onClick={() => navigate('/courses')} className="btn btn-secondary">
            Browse More Courses
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;

