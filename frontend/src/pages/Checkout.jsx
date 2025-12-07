import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Checkout.css';

const Checkout = () => {
  const [cart, setCart] = useState({ courses: [], totalAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await axios.get('/api/cart');
      setCart(res.data.cart);
    } catch (error) {
      toast.error('Failed to load cart');
      navigate('/cart');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (cart.courses.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setProcessing(true);

    try {
      const courseIds = cart.courses.map(item => item.courseId);
      const res = await axios.post('/api/orders', { courses: courseIds });

      if (res.data.url) {
        // Redirect to Stripe checkout
        window.location.href = res.data.url;
      } else {
        // Free courses - redirect to success
        toast.success('Enrolled successfully!');
        navigate('/payment/success', { state: { orderId: res.data.order._id } });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Checkout failed');
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1>Checkout</h1>
        
        <div className="checkout-content">
          <div className="checkout-items">
            <h2>Order Summary</h2>
            {cart.courses.map(item => (
              <div key={item.courseId} className="checkout-item">
                <div className="course-info">
                  <h3>{item.course?.title || 'Course'}</h3>
                  <p>{item.course?.instructor?.name}</p>
                </div>
                <span className="price">${item.price}</span>
              </div>
            ))}
            
            <div className="checkout-total">
              <div className="total-row">
                <span>Total:</span>
                <span className="total-amount">${cart.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="checkout-actions">
            <button 
              onClick={handleCheckout} 
              className="btn btn-primary btn-block"
              disabled={processing || cart.courses.length === 0}
            >
              {processing ? 'Processing...' : cart.totalAmount === 0 ? 'Enroll for Free' : 'Proceed to Payment'}
            </button>
            <button 
              onClick={() => navigate('/cart')} 
              className="btn btn-secondary btn-block"
            >
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

