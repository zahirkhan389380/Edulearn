import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiHeart, FiX } from 'react-icons/fi';
import { UPLOADS_URL } from '../config/api';
import './Wishlist.css';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const res = await axios.get('/api/wishlist');
      setWishlist(res.data.wishlist);
    } catch (error) {
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (courseId) => {
    try {
      await axios.delete(`/api/wishlist/${courseId}`);
      setWishlist(wishlist.filter(c => c._id !== courseId));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  if (loading) {
    return <div className="loading">Loading wishlist...</div>;
  }

  return (
    <div className="wishlist-page">
      <div className="container">
        <h1>My Wishlist</h1>
        
        {wishlist.length === 0 ? (
          <div className="empty-wishlist">
            <FiHeart size={64} />
            <h2>Your wishlist is empty</h2>
            <p>Start adding courses you're interested in!</p>
            <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlist.map(course => (
              <div key={course._id} className="wishlist-item">
                <Link to={`/courses/${course._id}`} className="course-link">
                  <div className="course-thumbnail">
                    {course.thumbnail ? (
                      <img src={course.thumbnail.startsWith('http') ? course.thumbnail : `${UPLOADS_URL}${course.thumbnail.replace('/uploads', '')}`} alt={course.title} />
                    ) : (
                      <div className="placeholder-thumbnail">No Image</div>
                    )}
                  </div>
                  <div className="course-info">
                    <h3>{course.title}</h3>
                    <p className="course-instructor">{course.instructor?.name}</p>
                    <div className="course-meta">
                      <span className="rating">⭐ {course.rating?.average || 0}</span>
                      <span className="price">${course.price}</span>
                    </div>
                  </div>
                </Link>
                <button 
                  onClick={() => removeFromWishlist(course._id)}
                  className="remove-btn"
                >
                  <FiX />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;

