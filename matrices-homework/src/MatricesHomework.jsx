import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Award, Check, CheckCircle2, ChevronDown, Clock3,
  FileCheck2, LockKeyhole, LogOut, RotateCcw, ShieldCheck, XCircle
} from 'lucide-react';
import './matrices-homework.css';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
const HOST_SESSION_KEY = 'mma-matrices-host-session';
const STUDENT_RESULT_KEY = 'mma-matrices-last-result-v1';
const TOTAL_SECONDS = 30 * 60;

function MathAtmosphere() {
  const symbols = ['π', '∑', '√x', 'x²', '∫', 'Δ', '∞', 'f(x)', 'a²+b²', 'θ', '÷', 'Σ'];
  return (
    <div className="mma-math-atmosphere" aria-hidden="true">
      {symbols.map((symbol, index) => <span key={index}>{symbol}</span>)}
    </div>
  );
}

async function callAssessmentApi(payload, hostToken) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('The assessment database has not been connected yet.');
  }

  const response = await fetch(SUPABASE_URL + '/functions/v1/matrices-homework', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: 'Bearer ' + SUPABASE_KEY,
      ...(hostToken ? { 'x-host-token': hostToken } : {})
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;
  return String(minutes).padStart(2, '0') + ':' + String(remaining).padStart(2, '0');
}

function Matrix({ rows, compact = false }) {
  const columns = rows && rows[0] ? rows[0].length : 1;
  return (
    <div className={'mma-matrix ' + (compact ? 'compact' : '')}>
      <span className="mma-matrix-bracket left" aria-hidden="true" />
      <div className="mma-matrix-cells" style={{ gridTemplateColumns: 'repeat(' + columns + ', minmax(1.35rem, auto))' }}>
        {rows.flat().map((value, index) => <span key={index}>{String(value).replace('-', '−')}</span>)}
      </div>
      <span className="mma-matrix-bracket right" aria-hidden="true" />
    </div>
  );
}

function ReferenceMatrices({ reference }) {
  return (
    <div className="mma-reference">
      <div className="mma-reference-heading">
        <span>REFERENCE</span>
        <b>Use these matrices for Questions 1–5</b>
      </div>
      <div className="mma-reference-list">
        {Object.entries(reference).map(([label, rows]) => (
          <div className="mma-reference-item" key={label}>
            <span>{label}<sub>{rows.length}×{rows[0].length}</sub></span>
            <Matrix rows={rows} />
          </div>
        ))}
      </div>
    </div>
  );
}

function EquationDisplay({ equation }) {
  return (
    <div className="mma-equation-display" aria-label="Matrix equation">
      <Matrix rows={equation.coefficients} compact />
      <span>×</span>
      <Matrix rows={equation.variables.map((value) => [value])} compact />
      <span>=</span>
      <Matrix rows={equation.result.map((value) => [value])} compact />
    </div>
  );
}

function ChoiceContent({ choice }) {
  if (choice && typeof choice === 'object' && Array.isArray(choice.matrix)) {
    return <Matrix rows={choice.matrix} compact />;
  }
  return <span>{choice}</span>;
}

function QuestionCard({ question, answer, onAnswer, reviewItem }) {
  const reviewing = Boolean(reviewItem);
  const status = reviewing
    ? reviewItem.selectedIndex === null ? 'missed' : reviewItem.isCorrect ? 'correct' : 'wrong'
    : '';

  return (
    <article className={'mma-question-card ' + (reviewing ? 'reviewing ' + status : '')} id={'question-' + question.id}>
      <div className="mma-question-top">
        <span className="mma-question-index">{String(question.id).padStart(2, '0')}</span>
        <div className="mma-question-title">
          <span>{question.topic}</span>
          <h3>Question {question.id}</h3>
        </div>
        {reviewing ? (
          <span className={'mma-review-chip ' + status}>
            {status === 'correct' ? <><CheckCircle2 size={14}/> Correct</> :
              status === 'wrong' ? <><XCircle size={14}/> Incorrect</> :
              <><Clock3 size={14}/> Not answered</>}
          </span>
        ) : <span className="mma-point-label">1 point</span>}
      </div>

      <p className="mma-question-prompt">{question.prompt}</p>
      {question.equation && <EquationDisplay equation={question.equation} />}

      <div className={'mma-options ' + (question.choices.some((choice) => choice && typeof choice === 'object' && choice.matrix) ? 'matrix-options' : '')}>
        {question.choices.map((choice, index) => {
          const selected = reviewing ? reviewItem.selectedIndex === index : answer === index;
          const correctOption = reviewing && reviewItem.correctIndex === index;
          const wrongSelection = reviewing && selected && !reviewItem.isCorrect;
          const classes = [
            'mma-option',
            selected ? 'selected' : '',
            correctOption ? 'correct-answer' : '',
            wrongSelection ? 'wrong-answer' : ''
          ].filter(Boolean).join(' ');
          return (
            <button
              type="button"
              key={index}
              className={classes}
              disabled={reviewing}
              onClick={() => onAnswer && onAnswer(question.id, index)}
              aria-pressed={selected}
            >
              <span className="mma-option-letter">{String.fromCharCode(65 + index)}</span>
              <span className="mma-option-content"><ChoiceContent choice={choice} /></span>
              {correctOption && <Check size={16} className="mma-option-check" />}
              {wrongSelection && <XCircle size={16} className="mma-option-cross" />}
            </button>
          );
        })}
      </div>

      {reviewing && (
        <div className="mma-explanation">
          <div className="mma-explanation-heading">
            <b>{reviewItem.isCorrect ? 'That is correct.' : 'Let’s review this one.'}</b>
            <span>Answer: {String.fromCharCode(65 + reviewItem.correctIndex)}</span>
          </div>
          {reviewItem.selectedIndex === null
            ? <p className="mma-answer-note">You did not select an answer before the assessment ended.</p>
            : !reviewItem.isCorrect
              ? <p className="mma-answer-note">Your answer: {String.fromCharCode(65 + reviewItem.selectedIndex)}</p>
              : null}
          <p>{reviewItem.explanation}</p>
        </div>
      )}
    </article>
  );
}

function AcademyBrand({ home = false }) {
  return (
    <a href="/" className="mma-brand" aria-label="Mr Mustafa Academy home">
      <span className="mma-brand-mark">M</span>
      <span><b>MR MUSTAFA</b><small>ACADEMY</small></span>
    </a>
  );
}

function StudentEntry({ studentName, setStudentName, error, onStart, loading }) {
  return (
    <main className="mma-entry-page">\n      <MathAtmosphere />
      <div className="mma-entry-header">
        <AcademyBrand />
        <span className="mma-entry-status"><ShieldCheck size={14}/> TIMED PRACTICE</span>
      </div>

      <section className="mma-entry-layout">
        <div className="mma-entry-copy">
          <span className="mma-eyebrow">MATHEMATICS · PRACTICE SET</span>
          <h1>Show what<br/>you <em>understand.</em></h1>
          <p className="mma-entry-description">
            A focused assessment on matrices, functions and mathematical reasoning.
            Work independently, keep an eye on the clock, and review each question when you finish.
          </p>
          <div className="mma-entry-stats">
            <div><b>13</b><span>Questions</span></div>
            <div><b>30</b><span>Minutes</span></div>
            <div><b>4</b><span>Choices each</span></div>
          </div>
          <div className="mma-entry-note">
            <span><LockKeyhole size={16}/></span>
            <p><b>Your attempt is recorded.</b><small>Your name, score and answer review are saved for the academy host.</small></p>
          </div>
        </div>

        <section className="mma-entry-card">
          <div className="mma-card-kicker"><span>YOUR DETAILS</span><small>01 / 01</small></div>
          <h2>Before you begin</h2>
          <p>Enter your first and second name as you would like them to appear in the results.</p>
          <form onSubmit={(event) => { event.preventDefault(); onStart(); }}>
            <label htmlFor="mma-student-name">First and second name</label>
            <input
              id="mma-student-name"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              placeholder="e.g. Adam Mohamed"
              autoComplete="name"
              maxLength={60}
              aria-invalid={Boolean(error)}
            />
            {error
              ? <span className="mma-field-error">{error}</span>
              : <span className="mma-field-help">Please enter two words: your first name and your second name.</span>}
            <button className="mma-primary-button mma-start-button" type="submit" disabled={loading}>
              {loading ? 'Preparing your questions…' : 'Start matrices homework'} <ArrowRight size={17}/>
            </button>
          </form>
          <div className="mma-card-footer"><Clock3 size={14}/><span>The 30-minute timer begins as soon as you press Start.</span></div>
        </section>
      </section>

      <footer className="mma-footer"><span>MR MUSTAFA ACADEMY</span><span>Work carefully. Use your time well.</span></footer>
    </main>
  );
}

function ExamHeader({ studentName, secondsLeft, answeredCount, total }) {
  const urgent = secondsLeft <= 300;
  return (
    <header className="mma-exam-header">
      <AcademyBrand />
      <div className="mma-header-progress">
        <span>{studentName}</span>
        <div className="mma-progress-track"><span style={{ width: (answeredCount / total * 100) + '%' }}/></div>
        <small>{answeredCount} of {total} answered</small>
      </div>
      <div className={'mma-clock ' + (urgent ? 'urgent' : '')}>
        <Clock3 size={16}/><b>{formatTime(secondsLeft)}</b><small>REMAINING</small>
      </div>
    </header>
  );
}

function ResultBanner({ result, reason }) {
  return (
    <section className="mma-result-banner">
      <span className="mma-result-kicker"><Award size={15}/> ASSESSMENT COMPLETE</span>
      <div className="mma-result-main">
        <div><strong>{result.score}<small>/{result.total}</small></strong><span>Correct answers</span></div>
        <i/>
        <div><strong>{result.percentage}<small>%</small></strong><span>Overall score</span></div>
        <div className="mma-result-progress">
          <div><span style={{ width: result.percentage + '%' }}/></div>
          <small>{reason === 'time' ? 'Time is up. Your answers have been submitted.' : 'Your answers have been submitted.'}</small>
        </div>
      </div>
      <p>Your result has been saved. Scroll down to review every question and its explanation.</p>
    </section>
  );
}

function HostLogin({ password, setPassword, error, loading, onSubmit }) {
  return (
    <main className="mma-host-page">\n      <MathAtmosphere />
      <div className="mma-host-top"><AcademyBrand/><span><LockKeyhole size={14}/> PRIVATE AREA</span></div>
      <section className="mma-host-login-card">
        <div className="mma-host-lock"><LockKeyhole size={22}/></div>
        <span className="mma-eyebrow">HOST ACCESS</span>
        <h1>Welcome back.</h1>
        <p>This area is reserved for the academy host. Enter your password to view student results.</p>
        <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
          <label htmlFor="mma-host-password">Host password</label>
          <input id="mma-host-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter your password"/>
          {error && <span className="mma-field-error">{error}</span>}
          <button className="mma-primary-button" type="submit" disabled={loading || !password}>
            {loading ? 'Checking…' : 'Open host dashboard'} <ArrowRight size={16}/>
          </button>
        </form>
        <a href="/" className="mma-host-back"><ArrowLeft size={14}/> Back to the student page</a>
      </section>
    </main>
  );
}

function HostDashboard({ attempts, loading, error, onReload, onLogout }) {
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState('');
  const filtered = useMemo(() => attempts.filter((item) => (item.student_name || '').toLowerCase().includes(search.toLowerCase())), [attempts, search]);
  const average = attempts.length ? Math.round(attempts.reduce((sum, item) => sum + Number(item.percentage || 0), 0) / attempts.length) : 0;
  const best = attempts.length ? Math.max(...attempts.map((item) => Number(item.score || 0))) : 0;

  return (
    <main className="mma-host-page mma-dashboard-page">\n      <MathAtmosphere />
      <div className="mma-host-top"><AcademyBrand/><div className="mma-host-top-actions"><span><ShieldCheck size={14}/> HOST DASHBOARD</span><button onClick={onLogout}><LogOut size={14}/> Sign out</button></div></div>
      <section className="mma-host-content">
        <div className="mma-host-heading">
          <div><span className="mma-eyebrow">MATRICES HOMEWORK · RESULTS</span><h1>Student <em>submissions.</em></h1><p>Every completed attempt, together in one place.</p></div>
          <button className="mma-refresh-button" onClick={onReload} disabled={loading}><RotateCcw size={15}/> Refresh results</button>
        </div>
        <div className="mma-host-stats">
          <article><span>SUBMISSIONS</span><b>{attempts.length}</b><small>Completed attempts</small></article>
          <article><span>AVERAGE</span><b>{average}%</b><small>Across all submissions</small></article>
          <article><span>HIGHEST SCORE</span><b>{best}/13</b><small>Best result so far</small></article>
        </div>
        <section className="mma-host-results">
          <div className="mma-host-results-head"><div><b>Assessment results</b><small>{filtered.length} {filtered.length === 1 ? 'student' : 'students'}</small></div><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a student name…" aria-label="Search student name"/></div>
          {error && <div className="mma-host-error">{error}</div>}
          {loading ? <div className="mma-host-empty">Loading submissions…</div> :
            filtered.length === 0 ? <div className="mma-host-empty">{attempts.length ? 'No student names match your search.' : 'No completed attempts yet. Student results will appear here.'}</div> :
              <div className="mma-host-table-wrap">
                <table className="mma-host-table">
                  <thead><tr><th>STUDENT</th><th>SCORE</th><th>PERCENTAGE</th><th>SUBMITTED</th><th/></tr></thead>
                  <tbody>{filtered.map((item) => (
                    <tr key={item.id}>
                      <td><b>{item.student_name}</b></td>
                      <td><strong>{item.score}/13</strong></td>
                      <td><span className="mma-host-percent">{Math.round(Number(item.percentage))}%</span></td>
                      <td>{new Date(item.submitted_at).toLocaleString()}</td>
                      <td><button className="mma-host-view" onClick={() => setExpanded(expanded === item.id ? '' : item.id)}>{expanded === item.id ? 'Close review' : 'View review'} <ChevronDown size={13}/></button></td>
                    </tr>
                  ))}</tbody>
                </table>
                {filtered.filter((item) => item.id === expanded).map((item) => (
                  <div className="mma-host-review" key={'review-' + item.id}>
                    <div><b>{item.student_name}</b><span>{item.score}/13 · {Math.round(Number(item.percentage))}%</span></div>
                    {(item.review || []).map((review) => (
                      <article key={review.questionId}>
                        <b>Q{String(review.questionId).padStart(2, '0')}</b>
                        <span>{review.isCorrect ? 'Correct' : review.selectedIndex === null ? 'Missed' : 'Incorrect'}</span>
                        <small>{review.explanation}</small>
                      </article>
                    ))}
                  </div>
                ))}
              </div>}
        </section>
        <p className="mma-host-privacy"><LockKeyhole size={13}/> Student names and results are visible only after host authentication.</p>
      </section>
    </main>
  );
}

export default function MatricesHomework() {
  const initialHostRoute = window.location.pathname.replace(/\/+$/, '') === '/host';
  const [mode, setMode] = useState(initialHostRoute ? 'host-login' : 'entry');
  const [studentName, setStudentName] = useState('');
  const [nameError, setNameError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [reference, setReference] = useState({});
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [deadline, setDeadline] = useState(null);
  const [result, setResult] = useState(null);
  const [finishReason, setFinishReason] = useState('manual');
  const [submitError, setSubmitError] = useState('');
  const [hostPassword, setHostPassword] = useState('');
  const [hostError, setHostError] = useState('');
  const [hostLoading, setHostLoading] = useState(false);
  const [hostToken, setHostToken] = useState('');
  const [attempts, setAttempts] = useState([]);
  const [attemptsLoading, setAttemptsLoading] = useState(false);
  const [attemptsError, setAttemptsError] = useState('');
  const answersRef = useRef({});
  const studentNameRef = useRef('');
  const startedAtRef = useRef(null);
  const submittingRef = useRef(false);
  const restoredAttemptRef = useRef(false);

  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { studentNameRef.current = studentName; }, [studentName]);

  const loadQuestions = useCallback(async () => {
    setLoadingQuestions(true);
    setLoadError('');
    try {
      const data = await callAssessmentApi({ action: 'get_questions' });
      setQuestions(data.questions || []);
      setReference(data.reference || {});
      if (!data.questions || data.questions.length !== 13) throw new Error('The question set is incomplete.');
    } catch (error) {
      setLoadError(error.message || 'Could not load the questions.');
    } finally {
      setLoadingQuestions(false);
    }
  }, []);

  useEffect(() => {
    if (!initialHostRoute) loadQuestions();
  }, [initialHostRoute, loadQuestions]);

  // Restore the latest completed attempt on this browser after the question set loads.
  useEffect(() => {
    if (initialHostRoute || questions.length !== 13 || restoredAttemptRef.current) return;
    restoredAttemptRef.current = true;
    try {
      const raw = localStorage.getItem(STUDENT_RESULT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || !saved.result || !Array.isArray(saved.result.review) || saved.result.review.length !== 13) return;
      const restoredAnswers = {};
      saved.result.review.forEach((item) => {
        if (Number.isInteger(item.selectedIndex)) restoredAnswers[item.questionId] = item.selectedIndex;
      });
      setStudentName(saved.studentName || '');
      studentNameRef.current = saved.studentName || '';
      setAnswers(restoredAnswers);
      answersRef.current = restoredAnswers;
      setResult(saved.result);
      setFinishReason(saved.finishReason || 'manual');
      setMode('review');
    } catch {
      localStorage.removeItem(STUDENT_RESULT_KEY);
    }
  }, [initialHostRoute, questions]);

  const loadHostResults = useCallback(async (token) => {
    setAttemptsLoading(true);
    setAttemptsError('');
    try {
      const data = await callAssessmentApi({ action: 'host_results' }, token);
      setAttempts(data.attempts || []);
      setMode('host-dashboard');
    } catch (error) {
      sessionStorage.removeItem(HOST_SESSION_KEY);
      setHostToken('');
      setHostError(error.message || 'Your host session has expired. Please sign in again.');
      setMode('host-login');
    } finally {
      setAttemptsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialHostRoute) return;
    const savedToken = sessionStorage.getItem(HOST_SESSION_KEY);
    if (savedToken) {
      setHostToken(savedToken);
      loadHostResults(savedToken);
    } else {
      setMode('host-login');
    }
  }, [initialHostRoute, loadHostResults]);

  useEffect(() => {
    const openHost = (event) => {
      if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'h') {
        event.preventDefault();
        window.location.assign('/host');
      }
    };
    window.addEventListener('keydown', openHost);
    return () => window.removeEventListener('keydown', openHost);
  }, []);

  const finishExam = useCallback(async (reason = 'manual') => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setFinishReason(reason);
    setMode('submitting');
    const elapsed = Math.min(TOTAL_SECONDS, Math.max(0, Math.round((Date.now() - (startedAtRef.current || Date.now())) / 1000)));
    const submittedAnswers = questions.map((question) => Number.isInteger(answersRef.current[question.id]) ? answersRef.current[question.id] : null);
    try {
      const data = await callAssessmentApi({
        action: 'submit',
        studentName: studentNameRef.current,
        answers: submittedAnswers,
        elapsedSeconds: elapsed,
        finishReason: reason
      });
      setResult(data);
      try {
        localStorage.setItem(STUDENT_RESULT_KEY, JSON.stringify({ studentName: studentNameRef.current, result: data, finishReason: reason, savedAt: new Date().toISOString() }));
      } catch (storageError) {
        // The server still stores the attempt if browser storage is unavailable.
      }
      setMode('review');
    } catch (error) {
      setSubmitError(error.message || 'Your answers could not be saved.');
      setMode('save-error');
      submittingRef.current = false;
    }
  }, [questions]);

  useEffect(() => {
    if (mode !== 'exam' || !deadline) return undefined;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) finishExam('time');
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [mode, deadline, finishExam]);

  const startExam = () => {
    const parts = studentName.trim().split(/\s+/).filter(Boolean);
    if (parts.length !== 2) {
      setNameError('Please enter your first and second name.');
      return;
    }
    if (loadingQuestions || questions.length !== 13) {
      setNameError('The questions are still loading. Please try again in a moment.');
      return;
    }
    setNameError('');
    localStorage.removeItem(STUDENT_RESULT_KEY);
    restoredAttemptRef.current = true;
    setAnswers({});
    answersRef.current = {};
    setResult(null);
    setSubmitError('');
    setSecondsLeft(TOTAL_SECONDS);
    submittingRef.current = false;
    startedAtRef.current = Date.now();
    setDeadline(Date.now() + TOTAL_SECONDS * 1000);
    setFinishReason('manual');
    setMode('exam');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const startNewAttempt = () => {
    localStorage.removeItem(STUDENT_RESULT_KEY);
    setResult(null);
    setAnswers({});
    answersRef.current = {};
    setStudentName('');
    studentNameRef.current = '';
    setFinishReason('manual');
    setMode('entry');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const chooseAnswer = (questionId, choiceIndex) => {
    setAnswers((current) => {
      const updated = { ...current, [questionId]: choiceIndex };
      answersRef.current = updated;
      return updated;
    });
  };

  const submitManually = () => {
    const unanswered = questions.filter((question) => !Number.isInteger(answersRef.current[question.id])).length;
    const message = unanswered
      ? 'You have ' + unanswered + ' unanswered question' + (unanswered === 1 ? '' : 's') + '. Submit anyway?'
      : 'Submit your assessment and see your results?';
    if (window.confirm(message)) finishExam('manual');
  };

  const handleHostLogin = async () => {
    setHostLoading(true);
    setHostError('');
    try {
      const data = await callAssessmentApi({ action: 'host_login', password: hostPassword });
      sessionStorage.setItem(HOST_SESSION_KEY, data.token);
      setHostToken(data.token);
      setHostPassword('');
      await loadHostResults(data.token);
    } catch (error) {
      setHostError(error.message || 'The password could not be verified.');
    } finally {
      setHostLoading(false);
    }
  };

  const logoutHost = () => {
    sessionStorage.removeItem(HOST_SESSION_KEY);
    setHostToken('');
    setAttempts([]);
    setMode('host-login');
  };

  const reviewItems = result && result.review ? result.review : [];
  const answeredCount = Object.keys(answers).length;
  const sections = useMemo(() => [...new Set(questions.map((question) => question.section))], [questions]);

  if (mode === 'host-login') {
    return <HostLogin password={hostPassword} setPassword={setHostPassword} error={hostError} loading={hostLoading} onSubmit={handleHostLogin}/>;
  }
  if (mode === 'host-dashboard') {
    return <HostDashboard attempts={attempts} loading={attemptsLoading} error={attemptsError} onReload={() => loadHostResults(hostToken)} onLogout={logoutHost}/>;
  }
  if (mode === 'submitting') {
    return <main className="mma-message-page"><MathAtmosphere /><div className="mma-message-card"><div className="mma-loading-spinner"/><h1>Submitting your work.</h1><p>Your answers are being marked and saved securely.</p></div></main>;
  }
  if (mode === 'save-error') {
    return <main className="mma-message-page"><MathAtmosphere /><div className="mma-message-card"><div className="mma-error-symbol"><XCircle size={25}/></div><h1>We couldn’t save that attempt.</h1><p>{submitError}</p><button className="mma-primary-button" onClick={() => { submittingRef.current = false; finishExam(finishReason); }}>Try saving again <RotateCcw size={15}/></button></div></main>;
  }
  if (mode === 'entry') {
    return <StudentEntry studentName={studentName} setStudentName={(value) => { setStudentName(value); setNameError(''); }} error={nameError || loadError} onStart={startExam} loading={loadingQuestions}/>;
  }
  if (loadingQuestions && questions.length === 0) {
    return <main className="mma-message-page"><MathAtmosphere /><div className="mma-message-card"><div className="mma-loading-spinner"/><h1>Preparing the assessment.</h1><p>Loading the question set for Mr Mustafa Academy.</p></div></main>;
  }
  if (loadError && questions.length === 0) {
    return <main className="mma-message-page"><MathAtmosphere /><div className="mma-message-card"><div className="mma-error-symbol"><XCircle size={25}/></div><h1>Questions are unavailable.</h1><p>{loadError}</p><button className="mma-primary-button" onClick={loadQuestions}>Try again <RotateCcw size={15}/></button></div></main>;
  }

  return (
    <div className="mma-assessment-shell">\n      <MathAtmosphere />
      <ExamHeader studentName={studentName} secondsLeft={secondsLeft} answeredCount={answeredCount} total={questions.length}/>
      <main className="mma-assessment-content">
        {mode === 'review' && result ? (
          <>
            <ResultBanner result={result} reason={finishReason}/>
            <div className="mma-review-toolbar"><div><b>Your answer review</b><span>Correct answers, missed questions and explanations.</span></div><button type="button" onClick={startNewAttempt}><RotateCcw size={14}/> New attempt</button></div>
          </>
        ) : (
          <>
            <div className="mma-exam-introduction">
              <div><span className="mma-eyebrow">MATRICES · MATHEMATICAL REASONING</span><h1>Take your time. <em>Think clearly.</em></h1><p>Answer every question. Move through the page in any order and change an answer before submitting.</p></div>
              <div><b>13</b><span>Questions</span></div>
            </div>
            <div className="mma-exam-instructions"><Clock3 size={15}/><span>30 minutes total. The assessment submits automatically when the timer reaches 00:00.</span></div>
          </>
        )}

        {mode === 'exam' && (
          <nav className="mma-question-jump" aria-label="Jump to question">
            {questions.map((question) => <a key={question.id} href={'#question-' + question.id} className={Number.isInteger(answers[question.id]) ? 'answered' : ''}>{question.id}</a>)}
          </nav>
        )}

        {sections.map((section) => (
          <section className="mma-question-section" key={section}>
            <div className="mma-section-heading"><div><span>SECTION</span><h2>{section}</h2></div><small>{questions.filter((question) => question.section === section).length} questions</small></div>
            {section === 'Part A — Matrices' && reference.A && <ReferenceMatrices reference={reference}/>}
            {questions.filter((question) => question.section === section).map((question) => {
              const reviewItem = mode === 'review' ? reviewItems.find((item) => item.questionId === question.id) : null;
              return <QuestionCard key={question.id} question={question} answer={answers[question.id]} onAnswer={mode === 'exam' ? chooseAnswer : undefined} reviewItem={reviewItem}/>;
            })}
          </section>
        ))}

        {mode === 'exam' && (
          <div className="mma-submit-bar"><div><b>{answeredCount} of {questions.length} answered</b><span>Check your choices before submitting.</span></div><button className="mma-primary-button" onClick={submitManually}>Submit assessment <ArrowRight size={16}/></button></div>
        )}
        {mode === 'review' && (
          <div className="mma-review-end"><FileCheck2 size={22}/><div><b>That’s the end of your review.</b><span>You can return to the assessment page to start a new attempt.</span></div><button type="button" className="mma-primary-button" onClick={startNewAttempt}>Start again <RotateCcw size={14}/></button></div>
        )}
      </main>
      <footer className="mma-footer"><span>MR MUSTAFA ACADEMY</span><span>{mode === 'review' ? 'Review completed' : 'Candidate: ' + studentName}</span></footer>
    </div>
  );
}
