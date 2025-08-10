import React, { useEffect, useState, useContext } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './alphaDashboard.css';

const ALLOWED_CLASSES = ['8th', '9th', '10th', '11th', '12th'];

const ManageTopics = () => {
  const { token } = useContext(AuthContext);
  const [classFilter, setClassFilter] = useState('');
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState('');
  const [topics, setTopics] = useState([]);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicClass, setNewTopicClass] = useState(ALLOWED_CLASSES[0]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [editingChapter, setEditingChapter] = useState('');

  useEffect(() => {
    if (!classFilter) {
      setChapters([]);
      setSelectedChapter('');
      return;
    }
    fetchChaptersByClass(classFilter);
  }, [classFilter]);

  useEffect(() => {
    fetchTopics();
  }, [classFilter, selectedChapter]);

  const fetchChaptersByClass = async (cls) => {
    try {
      const res = await api.get(`/chapters?className=${cls}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChapters(res.data);
      if (res.data.length > 0) {
        setSelectedChapter(res.data[0]._id);
      } else {
        setSelectedChapter('');
      }
    } catch (error) {
      alert('Failed to fetch chapters');
    }
  };

  const fetchTopics = async () => {
    if (!classFilter) {
      setTopics([]);
      return;
    }
    setLoading(true);
    try {
      let url = `/topics?className=${classFilter}`;
      if (selectedChapter) url += `&chapterId=${selectedChapter}`;
      const res = await api.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTopics(res.data);
    } catch (error) {
      alert('Failed to fetch topics');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopicName.trim()) {
      alert('Please enter topic name');
      return;
    }
    if (!newTopicClass) {
      alert('Please select class');
      return;
    }
    if (!selectedChapter) {
      alert('Please select chapter');
      return;
    }
    try {
      await api.post('/topics', {
        name: newTopicName.trim(),
        className: newTopicClass,
        chapterId: selectedChapter,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Topic added');
      setNewTopicName('');
      fetchTopics();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add topic');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this topic?')) return;
    try {
      await api.delete(`/topics/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Topic deleted');
      fetchTopics();
    } catch (error) {
      alert('Failed to delete topic');
    }
  };

  const startEditing = (topic) => {
    setEditingId(topic._id);
    setEditingName(topic.name);
    setEditingChapter(topic.chapterId);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName('');
    setEditingChapter('');
  };

  const saveEditing = async (id) => {
    if (!editingName.trim()) {
      alert('Topic name cannot be empty');
      return;
    }
    if (!editingChapter) {
      alert('Please select a chapter');
      return;
    }
    try {
      await api.put(`/topics/${id}`, {
        name: editingName.trim(),
        chapterId: editingChapter,
        className: classFilter,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Topic updated');
      cancelEditing();
      fetchTopics();
    } catch (error) {
      alert('Failed to update topic');
    }
  };

  useEffect(() => {
    if (!newTopicClass) return;
    const fetchChaptersForNewTopic = async () => {
      try {
        const res = await api.get(`/chapters?className=${newTopicClass}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.length > 0) {
          setSelectedChapter(res.data[0]._id);
        } else {
          setSelectedChapter('');
        }
      } catch {
        setSelectedChapter('');
      }
    };
    fetchChaptersForNewTopic();
  }, [newTopicClass]);

  return (
    <div className="dashboard-container" style={{ maxWidth: 900, margin: 'auto', padding: 20 }}>
      <h2>Manage Topics</h2>

      <div className="filter-row" style={{ marginBottom: 20, justifyContent: 'flex-start' }}>
        <label>
          Filter by Class:{' '}
          <select
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
            className="form-select"
          >
            <option value="">Select Class</option>
            {ALLOWED_CLASSES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>

        <label style={{ marginLeft: 20 }}>
          Filter by Chapter:{' '}
          <select
            value={selectedChapter}
            onChange={e => setSelectedChapter(e.target.value)}
            disabled={!chapters.length}
            className="form-select"
          >
            {chapters.length === 0 ? (
              <option>No chapters available</option>
            ) : (
              chapters.map(chap => (
                <option key={chap._id} value={chap._id}>
                  {chap.name}
                </option>
              ))
            )}
          </select>
        </label>
      </div>

      <form onSubmit={handleAddTopic} style={{ marginBottom: 30 }}>
        <h3>Add New Topic</h3>
        <input
          type="text"
          placeholder="Topic name"
          value={newTopicName}
          onChange={e => setNewTopicName(e.target.value)}
          style={{ marginRight: 10 }}
        />
        <select
          value={newTopicClass}
          onChange={e => setNewTopicClass(e.target.value)}
          style={{ marginRight: 10 }}
          className="form-select"
        >
          {ALLOWED_CLASSES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={selectedChapter}
          onChange={e => setSelectedChapter(e.target.value)}
          disabled={!chapters.length}
          style={{ marginRight: 10 }}
          className="form-select"
        >
          {chapters.length === 0 ? (
            <option>No chapters</option>
          ) : (
            chapters.map(chap => (
              <option key={chap._id} value={chap._id}>{chap.name}</option>
            ))
          )}
        </select>

        <button type="submit" className="action-btn">Add</button>
      </form>

      {loading ? (
        <p>Loading topics...</p>
      ) : topics.length === 0 ? (
        <p>No topics found.</p>
      ) : (
        <div className="table-wrapper">
          <table className="styled-table" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Topic Name</th>
                <th>Class</th>
                <th>Chapter</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {topics.map(({ _id, name, className, chapterId }) => {
                const chapterName = chapters.find(chap => chap._id === chapterId)?.name || 'Unknown';
                return (
                  <tr key={_id}>
                    <td>
                      {editingId === _id ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={e => setEditingName(e.target.value)}
                        />
                      ) : (
                        name
                      )}
                    </td>
                    <td>{className}</td>
                    <td>
                      {editingId === _id ? (
                        <select
                          value={editingChapter}
                          onChange={e => setEditingChapter(e.target.value)}
                          className="form-select"
                        >
                          {chapters.map(chap => (
                            <option key={chap._id} value={chap._id}>
                              {chap.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        chapterName
                      )}
                    </td>
                    <td>
                      {editingId === _id ? (
                        <>
                          <button onClick={() => saveEditing(_id)} className="action-btn">Save</button>{' '}
                          <button onClick={cancelEditing} className="action-btn">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEditing({ _id, name, chapterId })} className="action-btn">Edit</button>{' '}
                          <button onClick={() => handleDelete(_id)} className="action-btn" style={{ backgroundColor: 'red' }}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageTopics;
