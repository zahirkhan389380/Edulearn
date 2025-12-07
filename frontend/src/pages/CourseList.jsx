import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { UPLOADS_URL } from '../config/api';
import './CourseList.css';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    sort: 'newest'
  });

  useEffect(() => {
    fetchCourses();
  }, [filters]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.search) params.append('search', filters.search);
      if (filters.sort) params.append('sort', filters.sort);
      
      const res = await axios.get(`/api/courses?${params.toString()}`);
      setCourses(res.data.courses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Web Development', 'Data Science', 'Design', 'Business', 'Marketing', 'Photography'];

  return (
    <div className="course-list-page">
      <div className="container">
        <h1>All Courses</h1>
        
        <div className="filters">
          <input
            type="text"
            placeholder="Search courses..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="search-input"
          />
          
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            className="filter-select"
          >
            <option value="newest">Newest</option>
            <option value="rating">Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <div className="loading">Loading courses...</div>
        ) : (
          <div className="courses-grid">
            {courses.length === 0 ? (
              <p className="no-courses">No courses found</p>
            ) : (
              courses.map(course => (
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
                    <p className="course-category">{course.category}</p>
                    <p className="course-instructor">
                      {course.instructor?.name || 'Instructor'}
                    </p>
                    <div className="course-meta">
                      <span className="rating">⭐ {course.rating?.average || 0} ({course.rating?.count || 0})</span>
                      <span className="price">${course.price}</span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseList;

