import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Certificate.css';

const Certificate = () => {
  const { id } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificate();
  }, [id]);

  const fetchCertificate = async () => {
    try {
      const res = await axios.get(`/api/certificates/${id}`);
      setCertificate(res.data.certificate);
    } catch (error) {
      toast.error('Failed to load certificate');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading certificate...</div>;
  }

  if (!certificate) {
    return <div className="error">Certificate not found</div>;
  }

  return (
    <div className="certificate-page">
      <div className="certificate-container">
        <div className="certificate">
          <div className="certificate-header">
            <h1>Certificate of Completion</h1>
            <p>This is to certify that</p>
          </div>
          
          <div className="certificate-body">
            <h2>{certificate.user?.name}</h2>
            <p>has successfully completed the course</p>
            <h3>{certificate.course?.title}</h3>
          </div>

          <div className="certificate-footer">
            <div className="certificate-date">
              <p>Date: {new Date(certificate.issueDate).toLocaleDateString()}</p>
            </div>
            <div className="certificate-code">
              <p>Verification Code: {certificate.verificationCode}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Certificate;

