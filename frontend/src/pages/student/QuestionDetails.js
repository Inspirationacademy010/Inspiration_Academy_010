import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './QuestionDetails.css';

// Same parser as ManageQuestions.js to convert ^... to <sup>...</sup>
const parseSuperscriptToHTML = (text) => {
  if (!text) return '';
  let result = '';
  let i = 0;

  while (i < text.length) {
    if (text[i] === '^') {
      if (text[i + 1] === '(') {
        const closeIdx = text.indexOf(')', i + 2);
        if (closeIdx !== -1) {
          const supText = text.slice(i + 2, closeIdx);
          result += `<sup>${supText}</sup>`;
          i = closeIdx + 1;
          continue;
        }
      }
      if (i + 1 < text.length) {
        result += `<sup>${text[i + 1]}</sup>`;
        i += 2;
        continue;
      }
      result += '^';
      i++;
    } else {
      const char = text[i];
      if (char === '&') result += '&amp;';
      else if (char === '<') result += '&lt;';
      else if (char === '>') result += '&gt;';
      else if (char === '"') result += '&quot;';
      else if (char === "'") result += '&#39;';
      else result += char;
      i++;
    }
  }

  return result;
};

const QuestionDetails = () => {
  const { token } = useContext(AuthContext);
  const { id } = useParams();

  const [question, setQuestion] = useState(null);
  const [activeStep, setActiveStep] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [clickedSteps, setClickedSteps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchQuestion = async () => {
      setLoading(true);
      setMessage('');
      try {
        const { data } = await api.get(`/student/questions/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setQuestion(data);
      } catch (err) {
        console.error(err);
        setMessage('❌ Failed to load question');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestion();
  }, [id, token]);

  const handleStepClick = async (stepIndex) => {
    const stepNumber = stepIndex + 1;
    setActiveStep(stepIndex);
    setShowHint(true);
    setShowAnswer(false);
    setLoadingStep(stepIndex);

    try {
      const res = await api.post(
        '/student/step-click',
        { questionId: id, stepNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.status === 200 || res.status === 201) {
        setClickedSteps((prev) => [...new Set([...prev, stepNumber])]);
      }
    } catch (err) {
      console.error('❌ Error recording step click:', err);
      setMessage('❌ Failed to record step click');
    } finally {
      setLoadingStep(null);
    }
  };

  const handleRevealAnswer = () => setShowAnswer(true);

  if (loading) return <p>Loading question...</p>;
  if (!question) return <p>{message || 'Question not found'}</p>;

  const isCompleted =
    activeStep !== null &&
    clickedSteps.length === question.steps.length &&
    showAnswer;

  return (
    <div className="question-details">
      <h1
        dangerouslySetInnerHTML={{ __html: parseSuperscriptToHTML(question.title) }}
      />
      {isCompleted && <span className="checkmark">✅</span>}

      <p className="meta">
        <strong>Subject:</strong> {question.subject} |{' '}
        <strong>Chapter:</strong> {question.chapter} |{' '}
        <strong>Topic:</strong> {question.topic}
      </p>

      <div className="step-section">
        <h3>Steps</h3>
        <div className="step-buttons">
          {question.steps.map((_, index) => (
            <button
              key={index}
              onClick={() => handleStepClick(index)}
              disabled={loadingStep === index}
              className={`step-button ${activeStep === index ? 'active' : ''}`}
            >
              Step {index + 1}
            </button>
          ))}
        </div>

        {activeStep !== null && (
          <div className="step-display">
            {showHint && (
              <div className="hint">
                <h4>Hint:</h4>
                <p
                  dangerouslySetInnerHTML={{
                    __html: parseSuperscriptToHTML(question.steps[activeStep].hint),
                  }}
                />
                {!showAnswer && (
                  <button onClick={handleRevealAnswer}>Reveal Answer</button>
                )}
              </div>
            )}

            {showAnswer && (
              <div className="answer">
                <h4>Answer:</h4>
                <p
                  dangerouslySetInnerHTML={{
                    __html: parseSuperscriptToHTML(question.steps[activeStep].content),
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {isCompleted && (
        <p className="complete-message">🎉 You have completed this question!</p>
      )}

      {message && <p className="error">{message}</p>}
    </div>
  );
};

export default QuestionDetails;
