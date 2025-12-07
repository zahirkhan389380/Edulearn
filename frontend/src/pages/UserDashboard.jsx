import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { UPLOADS_URL } from '../config/api';
import './Dashboard.css';

const UserDashboard = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const res = await axios.get('/api/enrollments');
      setEnrollments(res.data.enrollments);
    } catch (error) {
      toast.error('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <h1>My Dashboard</h1>
        
        <div className="dashboard-content">
          <div className="enrollments-section">
            <h2>My Courses</h2>
            {enrollments.length === 0 ? (
              <div className="empty-state">
                <p>You haven't enrolled in any courses yet.</p>
                <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
              </div>
            ) : (
              <div className="enrollments-grid">
                {enrollments.map(enrollment => (
                  <div key={enrollment._id} className="enrollment-card">
                    <Link to={`/learn/${enrollment.course._id}`}>
                      <div className="course-thumbnail">
                        {enrollment.course.thumbnail ? (
                          <img src={enrollment.course.thumbnail.startsWith('http') ? enrollment.course.thumbnail : `${UPLOADS_URL}${enrollment.course.thumbnail.replace('/uploads', '')}`} alt={enrollment.course.title} />
                        ) : (
                          <div className="placeholder-thumbnail">No Image</div>
                        )}
                      </div>
                      <div className="course-info">
                        <h3>{enrollment.course.title}</h3>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ width: `${enrollment.progress.completionPercentage}%` }}
                          ></div>
                        </div>
                        <p className="progress-text">
                          {enrollment.progress.completionPercentage}% Complete
                        </p>
                        {enrollment.isCompleted && (
                          <span className="completed-badge">Completed ✓</span>
                        )}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

