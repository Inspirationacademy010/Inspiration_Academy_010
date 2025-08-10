import React, { useState, useEffect, useContext } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../../global.css';
import './StudentDashboard.css'; // ✅ make sure CSS is imported

const StudentDashboard = () => {
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/student/questions', {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Dedupe questions by _id
        const uniqueQuestionsMap = new Map();
        data.forEach((q) => {
          if (!uniqueQuestionsMap.has(q._id)) {
            uniqueQuestionsMap.set(q._id, q);
          }
        });
        setQuestions(Array.from(uniqueQuestionsMap.values()));
      } catch (err) {
        console.error(err);
        setError('❌ Failed to load questions');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [token]);

  // Build hierarchy for Subject -> Chapter -> Topic -> Questions
  const buildHierarchy = () => {
    const hierarchy = {};
    questions.forEach((q) => {
      if (!hierarchy[q.subject]) hierarchy[q.subject] = {};
      if (!hierarchy[q.subject][q.chapter]) hierarchy[q.subject][q.chapter] = {};
      if (!hierarchy[q.subject][q.chapter][q.topic]) hierarchy[q.subject][q.chapter][q.topic] = [];
      hierarchy[q.subject][q.chapter][q.topic].push(q);
    });
    return hierarchy;
  };

  const hierarchy = buildHierarchy();

  const subjects = Object.keys(hierarchy);
  const chapters = selectedSubject ? Object.keys(hierarchy[selectedSubject] || {}) : [];
  const topics =
    selectedSubject && selectedChapter
      ? Object.keys(hierarchy[selectedSubject][selectedChapter] || {})
      : [];
  const questionList =
    selectedSubject && selectedChapter && selectedTopic
      ? hierarchy[selectedSubject][selectedChapter][selectedTopic] || []
      : [];

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    setSelectedChapter(null);
    setSelectedTopic(null);
  };

  const handleChapterSelect = (chapter) => {
    setSelectedChapter(chapter);
    setSelectedTopic(null);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
  };

  return (
    <div className="dashboard-container">
      <h1>Welcome {user?.name} 👋</h1>
      <h3>Your Class: {user?.className}</h3>

      {loading && <p>Loading questions...</p>}
      {error && <p className="error-text">{error}</p>}

      {questions.length === 0 && !loading ? (
        <p>No questions available for your class.</p>
      ) : (
        <div className="selection-section">
          {/* Subject Selection */}
          {!selectedSubject && (
            <div>
              <h2>Select a Subject</h2>
              <div className="selection-list">
                {[...new Set(subjects)].map((subj) => (
                  <button
                    key={subj}
                    className="select-item"
                    onClick={() => handleSubjectSelect(subj)}
                  >
                    📚 {subj}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chapter Selection */}
          {selectedSubject && !selectedChapter && (
            <div>
              <h2>{selectedSubject}</h2>
              <button onClick={() => setSelectedSubject(null)} className="back-btn">
                ⬅ Back
              </button>
              <h3>Select a Chapter</h3>
              <div className="selection-list">
                {[...new Set(chapters)].map((ch) => (
                  <button
                    key={ch}
                    className="select-item"
                    onClick={() => handleChapterSelect(ch)}
                  >
                    📘 {ch}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Topic Selection */}
          {selectedChapter && !selectedTopic && (
            <div>
              <h2>{selectedChapter}</h2>
              <button onClick={() => setSelectedChapter(null)} className="back-btn">
                ⬅ Back
              </button>
              <h3>Select a Topic</h3>
              <div className="selection-list">
                {[...new Set(topics)].map((topic) => (
                  <button
                    key={topic}
                    className="select-item"
                    onClick={() => handleTopicSelect(topic)}
                  >
                    🔹 {topic}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Question List */}
          {selectedTopic && (
            <div>
              <h2>{selectedTopic}</h2>
              <button onClick={() => setSelectedTopic(null)} className="back-btn">
                ⬅ Back
              </button>
              <h3>Questions</h3>
              <div className="questions-list-container">
                {questionList.map((q) => (
                  <button
                    key={q._id}
                    className="select-item"
                    onClick={() => navigate(`/student/question/${q._id}`)}
                    dangerouslySetInnerHTML={{ __html: q.title }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
