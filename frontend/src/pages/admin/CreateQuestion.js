import React, { useState, useContext } from 'react';
import api from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './CreateQuestion.css';

// Superscript conversion map
const superscriptMap = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ'
};

const formatSuperscript = (text) => {
  return text.replace(/\^([0-9+\-=()ni]+)/g, (_, exp) =>
    exp.split('').map(char => superscriptMap[char] || char).join('')
  );
};

const CreateQuestion = () => {
  const { token } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    title: '',
    subject: 'Physics',
    chapter: '',
    topic: '',
    className: '8th',
  });

  const [steps, setSteps] = useState([{ stepNumber: 1, content: '', hint: '' }]);
  const [useGPT, setUseGPT] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const toTitleCase = (str) => {
    return str
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const processedValue = (name === 'title')
      ? formatSuperscript(value)
      : value;
    setFormData({ ...formData, [name]: processedValue });
  };

  const handleStepChange = (index, e) => {
    const { name, value } = e.target;
    const updatedSteps = [...steps];
    updatedSteps[index][name] = formatSuperscript(value);
    setSteps(updatedSteps);
  };

  const addStep = () => {
    setSteps([...steps, { stepNumber: steps.length + 1, content: '', hint: '' }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const normalizedFormData = {
        ...formData,
        subject: toTitleCase(formData.subject),
        chapter: toTitleCase(formData.chapter),
        topic: toTitleCase(formData.topic),
        className: toTitleCase(formData.className),
      };

      const endpoint = useGPT
        ? '/admin/create-question/gpt'
        : '/admin/create-question/manual';

      const payload = useGPT
        ? {
            title: normalizedFormData.title,
            subject: normalizedFormData.subject,
            chapter: normalizedFormData.chapter,
            topic: normalizedFormData.topic,
            className: normalizedFormData.className,
          }
        : {
            ...normalizedFormData,
            steps,
          };

      await api.post(endpoint, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage('✅ Question created successfully!');
      setFormData({
        title: '',
        subject: 'Physics',
        chapter: '',
        topic: '',
        className: '8th',
      });
      setSteps([{ stepNumber: 1, content: '', hint: '' }]);
    } catch (err) {
      console.error(err);
      setMessage('❌ Failed to create question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-question-container">
      <h1>
        Create Question {useGPT ? <span className="gpt-label">(GPT Assisted)</span> : '(Manual)'}
      </h1>

      <label className="checkbox-label">
        <input type="checkbox" checked={useGPT} onChange={() => setUseGPT(!useGPT)} />
        Use GPT for Step Generation
      </label>

      <form onSubmit={handleSubmit} className="question-form">
        <div className="form-field">
          <label>Title:</label>
          <input type="text" name="title" value={formData.title} onChange={handleChange} required />
        </div>

        <div className="form-field">
          <label>Subject:</label>
          <select name="subject" value={formData.subject} onChange={handleChange} required>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Maths">Maths</option>
          </select>
        </div>

        <div className="form-field">
          <label>Chapter:</label>
          <input type="text" name="chapter" value={formData.chapter} onChange={handleChange} required />
        </div>

        <div className="form-field">
          <label>Topic:</label>
          <input type="text" name="topic" value={formData.topic} onChange={handleChange} required />
        </div>

        <div className="form-field">
          <label>Class:</label>
          <select name="className" value={formData.className} onChange={handleChange}>
            <option value="8th">8th</option>
            <option value="9th">9th</option>
            <option value="10th">10th</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
          </select>
        </div>

        {!useGPT && (
          <div className="steps-section">
            <h3>Steps</h3>
            {steps.map((step, index) => (
              <div className="step-card" key={index}>
                <p>Step {step.stepNumber}</p>

                <div className="textarea-container">
                  <label>Step Content:</label>
                  <textarea
                    name="content"
                    placeholder="Step Content"
                    value={step.content}
                    onChange={(e) => handleStepChange(index, e)}
                    rows={4}
                    required
                  />
                </div>

                <div className="textarea-container" style={{ marginTop: '1rem' }}>
                  <label>Step Hint:</label>
                  <textarea
                    name="hint"
                    placeholder="Step Hint"
                    value={step.hint}
                    onChange={(e) => handleStepChange(index, e)}
                    rows={3}
                    required
                  />
                </div>
              </div>
            ))}
            <button type="button" onClick={addStep} className="add-step-btn">
              ➕ Add Step
            </button>
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Creating...' : 'Create Question'}
        </button>

        {message && <p className="status-message">{message}</p>}
      </form>
    </div>
  );
};

export default CreateQuestion;
