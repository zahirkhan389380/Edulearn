import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { UPLOADS_URL } from '../config/api';
import './Homepage.css';

const Homepage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/courses?sort=rating');
      setCourses(res.data.courses.slice(0, 6));
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="homepage">
      <section className="hero">
        <div className="hero-content">
          <h1>Learn Without Limits</h1>
          <p>Start, switch, or advance your career with thousands of courses</p>
          <Link to="/courses" className="btn btn-primary">Explore Courses</Link>
        </div>
      </section>

      <section className="featured-courses">
        <div className="container">
          <h2>Featured Courses</h2>
          {loading ? (
            <div className="loading">Loading courses...</div>
          ) : (
            <div className="courses-grid">
              {courses.map(course => (
                <Link key={course._id} to={`/courses/${course._id}`} className="course-card">
                  <div className="course-thumbnail">
                    {course.thumbnail ? (
                      <img src={course.thumbnail.startsWith('http') ? course.thumbnail : `${UPLOADS_URL}${course.thumbnail.replace('/uploads', '')}`} alt={course.title} />
                    ) : (
                      <div className="placeholder-thumbnail">No Image</div>
                    )}
                  </div>
                  <div className="course-info">
                    <h3>{course.title}</h3>
                    <p className="course-instructor">
                      {course.instructor?.name || 'Instructor'}
                    </p>
                    <div className="course-meta">
                      <span className="rating">⭐ {course.rating?.average || 0}</span>
                      <span className="price">${course.price}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Homepage;

