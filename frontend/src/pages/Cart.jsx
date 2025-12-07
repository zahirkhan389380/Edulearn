import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiShoppingCart, FiX } from 'react-icons/fi';
import { UPLOADS_URL } from '../config/api';
import './Cart.css';

const Cart = () => {
  const [cart, setCart] = useState({ courses: [], totalAmount: 0 });
  const [loading, setLoading] = useState(true);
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
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (courseId) => {
    try {
      await axios.delete(`/api/cart/${courseId}`);
      setCart({
        courses: cart.courses.filter(c => c.courseId !== courseId),
        totalAmount: cart.courses
          .filter(c => c.courseId !== courseId)
          .reduce((sum, item) => sum + item.price, 0)
      });
      toast.success('Removed from cart');
    } catch (error) {
      toast.error('Failed to remove from cart');
    }
  };

  const proceedToCheckout = () => {
    if (cart.courses.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return <div className="loading">Loading cart...</div>;
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Shopping Cart</h1>
        
        {cart.courses.length === 0 ? (
          <div className="empty-cart">
            <FiShoppingCart size={64} />
            <h2>Your cart is empty</h2>
            <p>Start adding courses to your cart!</p>
            <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.courses.map(item => (
                <div key={item.courseId} className="cart-item">
                  <Link to={`/courses/${item.courseId}`} className="course-link">
                    <div className="course-thumbnail">
                      {item.course?.thumbnail ? (
                        <img src={item.course.thumbnail.startsWith('http') ? item.course.thumbnail : `${UPLOADS_URL}${item.course.thumbnail.replace('/uploads', '')}`} alt={item.course.title} />
                      ) : (
                        <div className="placeholder-thumbnail">No Image</div>
                      )}
                    </div>
                    <div className="course-info">
                      <h3>{item.course?.title || 'Course'}</h3>
                      <p className="course-instructor">{item.course?.instructor?.name}</p>
                    </div>
                  </Link>
                  <div className="cart-item-actions">
                    <span className="price">${item.price}</span>
                    <button 
                      onClick={() => removeFromCart(item.courseId)}
                      className="remove-btn"
                    >
                      <FiX />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${cart.totalAmount.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Total:</span>
                <span className="total-amount">${cart.totalAmount.toFixed(2)}</span>
              </div>
              <button onClick={proceedToCheckout} className="btn btn-primary btn-block">
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;

