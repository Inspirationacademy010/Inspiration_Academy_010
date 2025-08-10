import React, { useEffect, useState, useContext, useCallback } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './AdminDashboard.css';

const Dashboard = () => {
  const { user, token } = useContext(AuthContext);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [filterClass, setFilterClass] = useState('All');

  const fetchPendingStudents = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/pending-students', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPendingStudents(data);
    } catch (err) {
      console.error('Error fetching pending students:', err);
    }
  }, [token]);

  const fetchAllStudents = useCallback(async () => {
    try {
      let url = '/admin/pending-students?all=true';
      if (filterClass !== 'All') {
        url += `&class=${filterClass}`;
      }
      const { data } = await api.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllStudents(data);
    } catch (err) {
      console.error('Error fetching all students:', err);
    }
  }, [filterClass, token]);

  useEffect(() => {
    fetchPendingStudents();
    fetchAllStudents();
  }, [fetchPendingStudents, fetchAllStudents]);

  const approveStudent = async (id) => {
    try {
      await api.put(`/admin/approve/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPendingStudents();
      fetchAllStudents();
    } catch (err) {
      console.error('Error approving student:', err);
    }
  };

  return (
    <div className="dashboard-container">
      <h2>Welcome, {user?.name}</h2>
      <h3>Admin Dashboard</h3>

      {/* Pending Students */}
      <section className="dashboard-section">
        <h3>Pending Students for Approval</h3>
        {pendingStudents.length === 0 ? (
          <p>No students pending for approval.</p>
        ) : (
          <div className="table-wrapper">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Class</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.className}</td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() => approveStudent(student._id)}
                      >
                        Approve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* All Students */}
      <section className="dashboard-section">
        <h3>All Students</h3>
        <div className="filter-row">
          <label htmlFor="classFilter">Filter by Class:</label>
          <select
            id="classFilter"
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
          >
            <option value="All">All</option>
            <option value="8th">8th</option>
            <option value="9th">9th</option>
            <option value="10th">10th</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
          </select>
        </div>

        {allStudents.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Class</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {allStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.className}</td>
                    <td>{student.isApproved ? 'Approved' : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
