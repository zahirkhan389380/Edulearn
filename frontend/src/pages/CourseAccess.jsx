import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import ReactPlayer from 'react-player';
import { FiCheck, FiPlay } from 'react-icons/fi';
import './CourseAccess.css';

const CourseAccess = () => {
  const { courseId } = useParams();
  const [enrollment, setEnrollment] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrollment();
  }, [courseId]);

  const fetchEnrollment = async () => {
    try {
      const res = await axios.get(`/api/enrollments/${courseId}`);
      setEnrollment(res.data.enrollment);
      if (res.data.enrollment.progress.lastAccessedLesson) {
        setCurrentLesson(res.data.enrollment.progress.lastAccessedLesson);
      } else if (res.data.enrollment.course.lessons.length > 0) {
        setCurrentLesson(res.data.enrollment.course.lessons[0]);
      }
    } catch (error) {
      toast.error('Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const selectLesson = async (lesson) => {
    setCurrentLesson(lesson);
    try {
      await axios.put(`/api/enrollments/${courseId}/progress`, {
        lessonId: lesson._id
      });
    } catch (error) {
      console.error('Failed to update progress');
    }
  };

  const markComplete = async () => {
    try {
      await axios.put(`/api/enrollments/${courseId}/progress`, {
        lessonId: currentLesson._id,
        completed: true
      });
      toast.success('Lesson marked as complete!');
      fetchEnrollment();
    } catch (error) {
      toast.error('Failed to mark lesson as complete');
    }
  };

  const isLessonCompleted = (lessonId) => {
    return enrollment?.progress.completedLessons.some(
      l => l._id === lessonId
    );
  };

  if (loading) {
    return <div className="loading">Loading course...</div>;
  }

  if (!enrollment) {
    return <div className="error">Course not found or not enrolled</div>;
  }

  const course = enrollment.course;
  const lessons = course.lessons || [];

  return (
    <div className="course-access-page">
      <div className="course-access-container">
        <div className="course-sidebar">
          <div className="course-header-sidebar">
            <h2>{course.title}</h2>
            <div className="course-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${enrollment.progress.completionPercentage}%` }}
                ></div>
              </div>
              <p>{enrollment.progress.completionPercentage}% Complete</p>
            </div>
          </div>
          
          <div className="lessons-sidebar">
            <h3>Course Content</h3>
            <div className="lessons-list">
              {lessons.map((lesson, index) => (
                <div
                  key={lesson._id}
                  className={`lesson-item ${currentLesson?._id === lesson._id ? 'active' : ''} ${isLessonCompleted(lesson._id) ? 'completed' : ''}`}
                  onClick={() => selectLesson(lesson)}
                >
                  <div className="lesson-number">
                    {isLessonCompleted(lesson._id) ? (
                      <FiCheck />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <div className="lesson-info">
                    <h4>{lesson.title}</h4>
                    <span className="lesson-duration">{lesson.duration} min</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="course-content-area">
          {currentLesson ? (
            <>
              <div className="lesson-header">
                <h1>{currentLesson.title}</h1>
                {currentLesson.description && (
                  <p className="lesson-description">{currentLesson.description}</p>
                )}
              </div>

              <div className="video-player-container">
                <ReactPlayer
                  url={currentLesson.videoUrl}
                  controls
                  width="100%"
                  height="500px"
                  onEnded={() => {
                    if (!isLessonCompleted(currentLesson._id)) {
                      markComplete();
                    }
                  }}
                />
              </div>

              <div className="lesson-actions">
                {!isLessonCompleted(currentLesson._id) && (
                  <button onClick={markComplete} className="btn btn-primary">
                    Mark as Complete
                  </button>
                )}
                {isLessonCompleted(currentLesson._id) && (
                  <span className="completed-badge">✓ Completed</span>
                )}
              </div>

              {enrollment.progress.completionPercentage === 100 && enrollment.isCompleted && (
                <div className="course-completion">
                  <h2>🎉 Congratulations! You've completed this course!</h2>
                  <button 
                    onClick={async () => {
                      try {
                        const res = await axios.post(`/api/certificates/generate/${courseId}`);
                        toast.success('Certificate generated!');
                        window.location.href = `/certificate/${res.data.certificate._id}`;
                      } catch (error) {
                        toast.error(error.response?.data?.message || 'Failed to generate certificate');
                      }
                    }}
                    className="btn btn-primary"
                  >
                    Generate Certificate
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="no-lesson">
              <FiPlay size={64} />
              <h2>Select a lesson to start learning</h2>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseAccess;

