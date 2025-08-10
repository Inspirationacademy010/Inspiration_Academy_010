import React, { useState, useContext } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './AdminAnalytics.css';

const AdminAnalytics = () => {
  const { token } = useContext(AuthContext);

  const [mode, setMode] = useState('student');
  const [filterType, setFilterType] = useState('id');
  const [filterValue, setFilterValue] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  const studentFilters = [
    { label: 'By ID', value: 'id' },
    { label: 'By Name', value: 'name' },
    { label: 'By Email', value: 'email' },
    { label: 'By Class', value: 'className' },
  ];

  const questionFilters = [
    { label: 'By ID', value: 'id' },
    { label: 'By Subject', value: 'subject' },
    { label: 'By Chapter', value: 'chapter' },
    { label: 'By Topic', value: 'topic' },
  ];

  const fetchAnalytics = async () => {
    if (!filterValue) return;
    setLoading(true);
    setAnalytics(null);

    try {
      let endpoint = '';

      if (mode === 'student') {
        if (filterType === 'id') endpoint = `/analytics/student/${filterValue}`;
        else endpoint = `/analytics/student?${filterType}=${encodeURIComponent(filterValue)}`;
      } else {
        if (filterType === 'id') endpoint = `/analytics/question/${filterValue}`;
        else endpoint = `/analytics/question?${filterType}=${encodeURIComponent(filterValue)}`;
      }

      const { data } = await api.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAnalytics(data);
    } catch (err) {
      console.error(err);
      setAnalytics({ error: '❌ Failed to fetch analytics' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analytics-container">
      <h1>Admin Analytics</h1>

      <div className="mode-toggle">
        <label>
          <input
            type="radio"
            value="student"
            checked={mode === 'student'}
            onChange={() => {
              setMode('student');
              setFilterType('id');
              setFilterValue('');
              setAnalytics(null);
            }}
          />
          Student Analytics
        </label>

        <label>
          <input
            type="radio"
            value="question"
            checked={mode === 'question'}
            onChange={() => {
              setMode('question');
              setFilterType('id');
              setFilterValue('');
              setAnalytics(null);
            }}
          />
          Question Analytics
        </label>
      </div>

      <div className="filter-controls">
        <label>Filter Type:</label>
        <select
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setFilterValue('');
            setAnalytics(null);
          }}
        >
          {(mode === 'student' ? studentFilters : questionFilters).map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <label>Filter Value:</label>
        <input
          type="text"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          placeholder={`Enter ${filterType}`}
        />
        <button onClick={fetchAnalytics} disabled={loading}>
          {loading ? 'Loading...' : 'Fetch Analytics'}
        </button>
      </div>

      <div className="analytics-results">
        {analytics && !analytics.error && mode === 'student' && Array.isArray(analytics) && (
          <div className="card">
            <h3>Student Step Click Logs</h3>
            {analytics.length === 0 ? (
              <p>No activity found for this student</p>
            ) : (
              <ul>
                {analytics.map((log, idx) => (
                  <li key={idx} className="log-entry">
                    <div>
                      <strong>{log.title}</strong> ({log.subject}/{log.chapter}/{log.topic}) |
                      Completed: {log.isCompleted ? '✅' : '❌'}
                    </div>
                    <div className="step-clicks">
                      <strong>Steps Clicked:</strong>
                      <ul>
                        {log.stepsClicked.map((step, stepIdx) => (
                          <li key={stepIdx}>
                            Step {step.stepNumber}: {step.content} <br />
                            Hint: {step.hint} <br />
                            Clicked At: {new Date(step.clickedAt).toLocaleString()}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {analytics && !analytics.error && mode === 'question' && (
          <div className="card">
            <h3>Question Analytics</h3>
            {(Array.isArray(analytics) ? analytics : [analytics]).map((q, idx) => (
              <div key={idx} className="question-block">
                <strong>{q.title}</strong> ({q.subject}/{q.chapter}/{q.topic})<br />
                Attempts: {q.totalAttempts}, Completions: {q.totalCompletions}, Rate: {q.completionRate}

                {Array.isArray(q.studentsAttempted) && q.studentsAttempted.length ? (
                  <div className="step-clicks">
                    <h4>Student Step Clicks:</h4>
                    <ul>
                      {q.studentsAttempted.map((student, i) => (
                        <li key={i}>
                          <strong>{student.name}</strong> ({student.email}) |
                          Completed: {student.isCompleted ? '✅' : '❌'}
                          <ul>
                            {student.stepsClicked.map((step, j) => (
                              <li key={j}>
                                Step {step.stepNumber}: {step.content} <br />
                                Hint: {step.hint} <br />
                                Clicked At: {new Date(step.clickedAt).toLocaleString()}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p>No student step clicks available</p>
                )}
              </div>
            ))}
          </div>
        )}

        {analytics && analytics.error && (
          <p className="error-message">{analytics.error}</p>
        )}
      </div>
    </div>
  );
};

export default AdminAnalytics;
