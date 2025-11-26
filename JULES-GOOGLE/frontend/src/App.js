import React, { useState } from 'react';
import './App.css';

function App() {
  const [topic, setTopic] = useState('');
  const [variables, setVariables] = useState('');
  const [proposal, setProposal] = useState('');
  const [simulatedData, setSimulatedData] = useState('');
  const [chapter4, setChapter4] = useState('');
  const [loading, setLoading] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setIsGenerated(false);

    const researchInput = {
      topic,
      variables: variables.split(',').map(v => v.trim()),
    };

    // Reset previous results
    setProposal('');
    setSimulatedData('');
    setChapter4('');

    try {
      // 1. Generate Proposal
      let response = await fetch('http://localhost:8000/generate_proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(researchInput),
      });
      let data = await response.json();
      setProposal(data.proposal);

      // 2. Simulate Data
      response = await fetch('http://localhost:8000/simulate_data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(researchInput),
      });
      data = await response.json();
      setSimulatedData(JSON.stringify(data.simulated_data, null, 2));

      // 3. Generate Chapter 4
      response = await fetch('http://localhost:8000/generate_chapter4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(researchInput),
      });
      data = await response.json();
      setChapter4(data.chapter4);

      setIsGenerated(true); // Enable download button

    } catch (error) {
      console.error("There was an error processing your request:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    const researchInput = {
      topic,
      variables: variables.split(',').map(v => v.trim()),
    };

    try {
      const response = await fetch('http://localhost:8000/assemble_thesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(researchInput),
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "thesis_draft.txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      console.error("There was an error downloading the file:", error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Thesis Generation App</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="topic-input">Research Topic:</label>
            <input
              id="topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="variables-input">Key Variables (comma-separated):</label>
            <input
              id="variables-input"
              type="text"
              value={variables}
              onChange={(e) => setVariables(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Generating...' : 'Generate Thesis'}
          </button>
        </form>

        {isGenerated && (
          <div className="download-section">
            <button onClick={handleDownload}>Download Full Thesis</button>
          </div>
        )}

        <div className="results">
          {proposal && (
            <div className="result-section">
              <h2>Generated Proposal</h2>
              <p>{proposal}</p>
            </div>
          )}
          {simulatedData && (
            <div className="result-section">
              <h2>Simulated Data</h2>
              <pre>{simulatedData}</pre>
            </div>
          )}
          {chapter4 && (
            <div className="result-section">
              <h2>Generated Chapter IV</h2>
              <p>{chapter4}</p>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
