import React, { useEffect, useState, useContext } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';

const ALLOWED_CLASSES = ['All', '8th', '9th', '10th', '11th', '12th'];

const ManageStudents = () => {
  const { token } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [classFilter, setClassFilter] = useState('All');
  const [refreshToggle, setRefreshToggle] = useState(false);

  useEffect(() => {
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classFilter, refreshToggle]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const query = classFilter === 'All' ? 'all=true' : `all=true&class=${classFilter}`;
      const res = await api.get(`/admin/pending-students?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data);
    } catch (error) {
      alert('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/approve/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Student approved');
      setRefreshToggle(prev => !prev);
    } catch (error) {
      alert('Failed to approve student');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      await api.delete(`/admin/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Student deleted');
      setRefreshToggle(prev => !prev);
    } catch (error) {
      alert('Failed to delete student');
    }
  };

  return (
    <div className="dashboard-container" style={{ maxWidth: 900, margin: 'auto', padding: 20 }}>
      <h2>Manage Students</h2>

      <div className="filter-row" style={{ justifyContent: 'flex-start', marginBottom: 20 }}>
        <label>
          Filter by Class:{' '}
          <select
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
            className="form-select"
          >
            {ALLOWED_CLASSES.map(cls => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p>Loading students...</p>
      ) : students.length === 0 ? (
        <p>No students found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="styled-table" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Class</th>
                <th>Approved</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(({ _id, name, email, className, isApproved }) => (
                <tr key={_id}>
                  <td>{name}</td>
                  <td>{email}</td>
                  <td>{className}</td>
                  <td>{isApproved ? 'Yes' : 'No'}</td>
                  <td>
                    {!isApproved && (
                      <button
                        onClick={() => handleApprove(_id)}
                        className="action-btn"
                        style={{ marginRight: 8 }}
                      >
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(_id)}
                      className="action-btn"
                      style={{ backgroundColor: 'red', color: 'white' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;
