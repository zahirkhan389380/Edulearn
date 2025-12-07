import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiHeart, FiShoppingCart, FiStar, FiCheck } from 'react-icons/fi';
import './CourseDetails.css';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);
  const [inCart, setInCart] = useState(false);

  useEffect(() => {
    fetchCourse();
    if (user) {
      checkWishlist();
    }
  }, [id, user]);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`/api/courses/${id}`);
      setCourse(res.data.course);
    } catch (error) {
      toast.error('Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const checkWishlist = async () => {
    try {
      const res = await axios.get('/api/wishlist');
      const wishlistIds = res.data.wishlist.map(c => c._id);
      setInWishlist(wishlistIds.includes(id));
    } catch (error) {
      // Not in wishlist
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (inWishlist) {
        await axios.delete(`/api/wishlist/${id}`);
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await axios.post(`/api/wishlist/${id}`);
        setInWishlist(true);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const addToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/cart', { courseId: id });
      setInCart(true);
      toast.success('Added to cart');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  const enrollNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/checkout', { state: { courses: [id] } });
  };

  if (loading) {
    return <div className="loading">Loading course...</div>;
  }

  if (!course) {
    return <div className="error">Course not found</div>;
  }

  return (
    <div className="course-details-page">
      <div className="container">
        <div className="course-header">
          <div className="course-main">
            <h1>{course.title}</h1>
            <p className="course-meta-info">
              By {course.instructor?.name} • {course.category} • {course.level}
            </p>
            <div className="course-rating">
              <span className="rating-value">⭐ {course.rating?.average || 0}</span>
              <span className="rating-count">({course.rating?.count || 0} ratings)</span>
              <span className="students-count">{course.studentsEnrolled || 0} students</span>
            </div>
            
            <div className="course-actions">
              {course.isEnrolled ? (
                <Link to={`/learn/${id}`} className="btn btn-primary">
                  Continue Learning
                </Link>
              ) : (
                <>
                  <button onClick={toggleWishlist} className={`btn btn-secondary ${inWishlist ? 'active' : ''}`}>
                    <FiHeart /> {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                  </button>
                  {course.price === 0 ? (
                    <button onClick={enrollNow} className="btn btn-primary">
                      Enroll for Free
                    </button>
                  ) : (
                    <>
                      <button onClick={addToCart} className="btn btn-secondary">
                        <FiShoppingCart /> Add to Cart
                      </button>
                      <button onClick={enrollNow} className="btn btn-primary">
                        Enroll Now - ${course.price}
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="course-sidebar">
            <div className="price-card">
              <div className="price">${course.price}</div>
              {course.price > 0 && (
                <button onClick={enrollNow} className="btn btn-primary btn-block">
                  Buy Now
                </button>
              )}
              {course.price === 0 && (
                <button onClick={enrollNow} className="btn btn-primary btn-block">
                  Enroll for Free
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="course-content">
          <div className="course-description">
            <h2>About this course</h2>
            <p>{course.description}</p>
            
            <h2>What you'll learn</h2>
            <ul className="learning-points">
              <li>Comprehensive understanding of the subject</li>
              <li>Practical skills you can apply immediately</li>
              <li>Real-world projects and examples</li>
            </ul>
          </div>

          <div className="course-curriculum">
            <h2>Course Curriculum</h2>
            <div className="lessons-list">
              {course.lessons && course.lessons.length > 0 ? (
                course.lessons.map((lesson, index) => (
                  <div key={lesson._id} className="lesson-item">
                    <span className="lesson-number">{index + 1}</span>
                    <div className="lesson-info">
                      <h4>{lesson.title}</h4>
                      <span className="lesson-duration">{lesson.duration} min</span>
                    </div>
                    {lesson.isPreview && <span className="preview-badge">Preview</span>}
                  </div>
                ))
              ) : (
                <p>No lessons available yet</p>
              )}
            </div>
          </div>

          <div className="course-reviews">
            <h2>Student Reviews</h2>
            {course.reviews && course.reviews.length > 0 ? (
              <div className="reviews-list">
                {course.reviews.map(review => (
                  <div key={review._id} className="review-item">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <div className="reviewer-avatar">
                          {review.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <h4>{review.user?.name || 'Anonymous'}</h4>
                          <div className="review-rating">
                            {'⭐'.repeat(review.rating)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="review-comment">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>No reviews yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;

