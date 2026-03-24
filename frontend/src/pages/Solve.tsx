import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import MonacoEditor from '@monaco-editor/react';
import { api } from '../lib/api';
import AnimatedButton from '../components/AnimatedButton';
import Confetti from '../components/Confetti';

interface TestResult {
  passed: number;
  failed: number;
  is_solved: boolean;
  error?: string;
  details?: string;
}

export default function Solve() {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState<any>(null);
  const [methodCode, setMethodCode] = useState('');
  const [fullCode, setFullCode] = useState('');
  const [language, setLanguage] = useState('java');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState<string | null>(null);
  const [isLeetCodeMode, setIsLeetCodeMode] = useState(true); // Toggle between LeetCode and Full code mode

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const response = await api.get(`/api/problems/${problemId}`);
        setProblem(response.data);
        
        // Full boilerplate with main method
        const boilerplate = response.data.boilerplate_code || '';
        setFullCode(boilerplate);
        
        // Extract just the method body for LeetCode mode
        // Find the method signature and extract everything between its opening { and closing }
        const methodMatch = boilerplate.match(/public static[^{]*\{([\s\S]*?)\n\s*\}/);
        if (methodMatch) {
          // Extract the method body content
          const methodBody = methodMatch[1].trim();
          setMethodCode(methodBody);
        } else {
          setMethodCode('// Write your code here');
        }
      } catch (error) {
        console.error('Error fetching problem:', error);
      } finally {
        setLoading(false);
      }
    };

    if (problemId) {
      fetchProblem();
    }
  }, [problemId]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // Build complete code to submit
      let codeToSubmit = fullCode;
      
      // If in LeetCode mode, merge the edited method body back into full code
      if (isLeetCodeMode) {
        // Find and replace the method body while preserving main() and other code
        codeToSubmit = fullCode.replace(
          /\/\/\s*Write your code here[\s\S]*?(?=\n\s*\}(?:\n|$))/,
          `// Write your code here\n        ${methodCode}`
        );
      }
      
      // Submit the full code which already has the main() method predefined
      const response = await api.post(`/api/problems/solve`, {
        problem_id: problemId,
        code_content: codeToSubmit,
      });
      setResult(response.data);
      // show transient submission success message
      setSubmissionMessage('Submission successful')
      setTimeout(() => setSubmissionMessage(null), 3000)
    } catch (error) {
      setResult({
        passed: 0,
        failed: 0,
        is_solved: false,
        error: 'Error submitting solution',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = () => {
    const textToCopy = isLeetCodeMode ? methodCode : fullCode;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white">Loading problem...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 motion-safe:animate-fade-up">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/problems')}
          className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors mb-6"
        >
          <ArrowLeft size={20} />
          Back to Problems
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Problem Description */}
          <div className="space-y-4">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6">
              <h1 className="text-3xl font-bold text-white mb-4">{problem?.title}</h1>

              <div className="space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-indigo-400 mb-2">Description</h2>
                  <p className="text-slate-300">{problem?.description}</p>
                </div>

                {problem?.examples && problem.examples.length > 0 && (
                  <div>
                    <h2 className="text-sm font-semibold text-indigo-400 mb-2">Examples</h2>
                    <div className="space-y-2">
                      {problem.examples.map((example: any, idx: number) => (
                        <div
                          key={idx}
                          className="bg-slate-900/50 border border-slate-600 rounded p-3 text-sm font-mono text-slate-300"
                        >
                          <p>
                            <span className="text-green-400">Input:</span> {example.input}
                          </p>
                          <p>
                            <span className="text-blue-400">Output:</span> {example.output}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-indigo-900/50 border border-indigo-700 rounded-full text-sm text-indigo-300">
                    Difficulty: {problem?.difficulty}
                  </span>
                  <span className="px-3 py-1 bg-amber-900/50 border border-amber-700 rounded-full text-sm text-amber-300">
                    {/* Show +2 for Easy problems on UI as requested */}
                    {problem?.difficulty && problem.difficulty.toLowerCase() === 'easy' ? 2 : problem?.points} pts
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Code Editor */}
          <div className="space-y-4">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-slate-700">
                <div className="flex items-center gap-4">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-slate-700 text-white px-3 py-2 rounded text-sm"
                  >
                    <option value="java">Java</option>
                  </select>
                  
                  {/* LeetCode Mode Toggle */}
                  <button
                    onClick={() => setIsLeetCodeMode(!isLeetCodeMode)}
                    className={`px-3 py-1 rounded text-xs font-medium transition ${
                      isLeetCodeMode 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {isLeetCodeMode ? '📝 LeetCode Mode' : '📄 Full Code'}
                  </button>
                </div>

                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <MonacoEditor
                height="400px"
                language="java"
                value={isLeetCodeMode ? methodCode : fullCode}
                onChange={(value) => isLeetCodeMode ? setMethodCode(value || '') : setFullCode(value || '')}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  tabSize: 2,
                }}
              />
            </div>

            <AnimatedButton
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700"
            >
              {submitting ? 'Submitting...' : 'Submit Solution'}
            </AnimatedButton>
            {submissionMessage && <div className="mt-2 text-sm text-green-600 dark:text-green-400">{submissionMessage}</div>}

            {/* Result Section */}
            {result && (
              <>
                {result.is_solved && <Confetti count={48} duration={3500} />}
                <div
                  className={`rounded-lg p-6 motion-safe:animate-fade-up ${
                    result.error ? 'bg-red-50 dark:bg-red-900/30' : 'bg-green-50 dark:bg-green-900/30'
                  }`}
                >
                  {result.error ? (
                    <div>
                      <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">
                        Error
                      </h3>
                      <p className="text-red-700 dark:text-red-300">{result.error}</p>
                      {result.details && (
                        <pre className="mt-3 bg-red-900/20 p-3 rounded text-xs overflow-auto text-red-600 dark:text-red-300">
                          {result.details}
                        </pre>
                      )}
                    </div>
                  ) : (
                    <div>
                      <h3
                        className={`text-lg font-semibold mb-3 ${
                          result.is_solved
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {result.is_solved ? '🎉 Solution Accepted!' : 'Tests Failed'}
                      </h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-800/50 rounded p-3">
                          <p className="text-sm text-slate-400">Passed</p>
                          <p className="text-2xl font-bold text-green-400">{result.passed}</p>
                        </div>
                        <div className="bg-slate-800/50 rounded p-3">
                          <p className="text-sm text-slate-400">Failed</p>
                          <p className="text-2xl font-bold text-red-400">{result.failed}</p>
                        </div>
                      </div>

                      {result.details && (
                        <div className="mt-4">
                          <p className="text-sm text-slate-400 mb-2">Details:</p>
                          <pre className="bg-slate-900/50 p-3 rounded text-xs overflow-auto text-slate-300">
                            {result.details}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
