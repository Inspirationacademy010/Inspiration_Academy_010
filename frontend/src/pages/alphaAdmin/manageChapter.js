import React, { useState, useEffect, useContext } from 'react';
import api from '../../api/api'; // axios instance without auth header by default
import { AuthContext } from '../../context/AuthContext';
import './alphaDashboard.css';

const ALLOWED_CLASSES = ['8th', '9th', '10th', '11th', '12th'];

const ManageChapters = () => {
  const { token } = useContext(AuthContext);
  const [chapters, setChapters] = useState([]);
  const [classFilter, setClassFilter] = useState('');
  const [newChapterName, setNewChapterName] = useState('');
  const [newChapterClass, setNewChapterClass] = useState(ALLOWED_CLASSES[0]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    fetchChapters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classFilter]);

  const fetchChapters = async () => {
    setLoading(true);
    try {
      let url = '/chapters';
      if (classFilter) url += `?className=${classFilter}`;
      const res = await api.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChapters(res.data);
    } catch (error) {
      alert('Failed to fetch chapters');
    } finally {
      setLoading(false);
    }
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!newChapterName.trim()) {
      alert('Please enter chapter name');
      return;
    }
    try {
      await api.post(
        '/chapters',
        {
          name: newChapterName.trim(),
          className: newChapterClass,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert('Chapter added');
      setNewChapterName('');
      fetchChapters();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add chapter');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this chapter?')) return;
    try {
      await api.delete(`/chapters/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Chapter deleted');
      fetchChapters();
    } catch (error) {
      alert('Failed to delete chapter');
    }
  };

  const startEditing = (id, name) => {
    setEditingId(id);
    setEditingName(name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName('');
  };

  const saveEditing = async (id) => {
    if (!editingName.trim()) {
      alert('Chapter name cannot be empty');
      return;
    }
    try {
      await api.put(
        `/chapters/${id}`,
        { name: editingName.trim() },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert('Chapter updated');
      setEditingId(null);
      setEditingName('');
      fetchChapters();
    } catch (error) {
      alert('Failed to update chapter');
    }
  };

  return (
    <div className="dashboard-container">
      <h2>Manage Chapters</h2>

      <div
        className="filter-row"
        style={{ justifyContent: 'flex-start', marginBottom: '20px' }}
      >
        <label>
          Filter by Class:{' '}
          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
            <option value="">All</option>
            {ALLOWED_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <form onSubmit={handleAddChapter} style={{ marginBottom: '30px' }} className="chapter-form">
        <h3>Add New Chapter</h3>
        <input
          type="text"
          placeholder="Chapter name"
          value={newChapterName}
          onChange={(e) => setNewChapterName(e.target.value)}
          className="form-input"
          style={{ marginRight: 10 }}
        />
        <select
          value={newChapterClass}
          onChange={(e) => setNewChapterClass(e.target.value)}
          className="form-select"
          style={{ marginRight: 10 }}
        >
          {ALLOWED_CLASSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button type="submit" className="action-btn">
          Add
        </button>
      </form>

      {loading ? (
        <p>Loading chapters...</p>
      ) : chapters.length === 0 ? (
        <p>No chapters found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="styled-table">
            <thead>
              <tr>
                <th>Chapter Name</th>
                <th>Class</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {chapters.map(({ _id, name, className }) => (
                <tr key={_id}>
                  <td>
                    {editingId === _id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="form-input"
                      />
                    ) : (
                      name
                    )}
                  </td>
                  <td>{className}</td>
                  <td>
                    {editingId === _id ? (
                      <>
                        <button onClick={() => saveEditing(_id)} className="action-btn">
                          Save
                        </button>{' '}
                        <button onClick={cancelEditing} className="action-btn">
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEditing(_id, name)} className="action-btn">
                          Edit
                        </button>{' '}
                        <button onClick={() => handleDelete(_id)} className="action-btn">
                          Delete
                        </button>
                      </>
                    )}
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

export default ManageChapters;
