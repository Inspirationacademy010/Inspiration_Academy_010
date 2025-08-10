import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './alphaDashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  // Example: Use token for API calls here if needed

  return (
    <div className="alpha-dashboard-container">
      <h1>Alpha Admin Dashboard</h1>
      <p>Welcome, Alpha Admin! Manage the system using the links below.</p>

      <div className="alpha-dashboard-buttons">
        <button onClick={() => navigate('/alphaadmin/manage-chapters')}>
          Manage Chapters
        </button>

        <button onClick={() => navigate('/alphaadmin/manage-topics')}>
          Manage Topics
        </button>

        <button onClick={() => navigate('/alphaadmin/manage-students')}>
          Manage Students
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
