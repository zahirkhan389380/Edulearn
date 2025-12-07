import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiEyeOff } from 'react-icons/fi';
import { UPLOADS_URL } from '../config/api';
import './InstructorDashboard.css';

const InstructorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    price: 0,
    level: 'Beginner',
    thumbnail: ''
  });
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get('/api/instructor/dashboard');
      setStats(res.data.stats);
      setCourses(res.data.courses);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Upload image if a new file was selected
      let thumbnailUrl = formData.thumbnail;
      if (thumbnailFile) {
        thumbnailUrl = await uploadImage();
        if (!thumbnailUrl) {
          return; // Stop if image upload failed
        }
      }

      const courseData = {
        ...formData,
        thumbnail: thumbnailUrl
      };

      if (editingCourse) {
        await axios.put(`/api/courses/${editingCourse._id}`, courseData);
        toast.success('Course updated');
      } else {
        await axios.post('/api/courses', courseData);
        toast.success('Course created');
      }
      setShowCourseForm(false);
      setEditingCourse(null);
      setFormData({ title: '', category: '', description: '', price: 0, level: 'Beginner', thumbnail: '' });
      setThumbnailFile(null);
      setThumbnailPreview(null);
      fetchDashboard();
    } catch (error) {
      toast.error('Failed to save course');
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      category: course.category,
      description: course.description,
      price: course.price,
      level: course.level,
      thumbnail: course.thumbnail || ''
    });
    setThumbnailPreview(course.thumbnail || null);
    setThumbnailFile(null);
    setShowCourseForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!thumbnailFile) return null;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', thumbnailFile);

      const res = await axios.post('/api/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      return res.data.url;
    } catch (error) {
      toast.error('Failed to upload image');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    try {
      await axios.delete(`/api/courses/${courseId}`);
      toast.success('Course deleted');
      fetchDashboard();
    } catch (error) {
      toast.error('Failed to delete course');
    }
  };

  const togglePublish = async (courseId, currentStatus) => {
    try {
      await axios.put(`/api/instructor/courses/${courseId}/publish`);
      toast.success(currentStatus ? 'Course unpublished' : 'Course published');
      fetchDashboard();
    } catch (error) {
      toast.error('Failed to update course');
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="instructor-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Instructor Dashboard</h1>
          <button onClick={() => setShowCourseForm(true)} className="btn btn-primary">
            <FiPlus /> Create New Course
          </button>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Courses</h3>
              <p className="stat-value">{stats.totalCourses}</p>
            </div>
            <div className="stat-card">
              <h3>Published</h3>
              <p className="stat-value">{stats.publishedCourses}</p>
            </div>
            <div className="stat-card">
              <h3>Total Students</h3>
              <p className="stat-value">{stats.totalStudents}</p>
            </div>
            <div className="stat-card">
              <h3>Total Revenue</h3>
              <p className="stat-value">${stats.totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        )}

        {showCourseForm && (
          <div className="modal-overlay" onClick={() => {
            setShowCourseForm(false);
            setEditingCourse(null);
            setFormData({ title: '', category: '', description: '', price: 0, level: 'Beginner', thumbnail: '' });
            setThumbnailFile(null);
            setThumbnailPreview(null);
          }}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{editingCourse ? 'Edit Course' : 'Create New Course'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows="5"
                  />
                </div>
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Course Thumbnail</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="file-input"
                  />
                  {thumbnailPreview && (
                    <div className="thumbnail-preview">
                      <img src={thumbnailPreview} alt="Thumbnail preview" />
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnailFile(null);
                          setThumbnailPreview(null);
                          setFormData({ ...formData, thumbnail: '' });
                        }}
                        className="remove-thumbnail-btn"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {!thumbnailPreview && formData.thumbnail && (
                    <div className="thumbnail-preview">
                      <img src={formData.thumbnail.startsWith('http') ? formData.thumbnail : `${UPLOADS_URL}${formData.thumbnail.replace('/uploads', '')}`} alt="Current thumbnail" />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, thumbnail: '' });
                        }}
                        className="remove-thumbnail-btn"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={uploading}>
                    {uploading ? 'Uploading...' : editingCourse ? 'Update' : 'Create'} Course
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCourseForm(false);
                      setEditingCourse(null);
                      setFormData({ title: '', category: '', description: '', price: 0, level: 'Beginner', thumbnail: '' });
                      setThumbnailFile(null);
                      setThumbnailPreview(null);
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="courses-section">
          <h2>My Courses</h2>
          {courses.length === 0 ? (
            <p>No courses yet. Create your first course!</p>
          ) : (
            <div className="courses-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(course => (
                    <tr key={course._id}>
                      <td>{course.title}</td>
                      <td>{course.category}</td>
                      <td>${course.price}</td>
                      <td>
                        <span className={`status-badge ${course.isPublished ? 'published' : 'draft'}`}>
                          {course.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => togglePublish(course._id, course.isPublished)}
                            className="icon-btn"
                            title={course.isPublished ? 'Unpublish' : 'Publish'}
                          >
                            {course.isPublished ? <FiEyeOff /> : <FiEye />}
                          </button>
                          <button
                            onClick={() => handleEdit(course)}
                            className="icon-btn"
                            title="Edit"
                          >
                            <FiEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(course._id)}
                            className="icon-btn delete"
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;

