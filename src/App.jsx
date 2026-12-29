import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, ArrowLeft, Bookmark, BookmarkCheck, BookOpen, BookOpenCheck,
  Check, ChevronDown, Clock3, GraduationCap, Headphones, LogIn, Menu,
  Search, Sparkles, Target, Trophy, UserPlus, Volume2, X, BarChart3,
  FileText, Calculator, CircleHelp, RotateCcw, Play, Pause, ListChecks
} from 'lucide-react';

const EXAMS = [
  { id: 'SAT', title: 'SAT', summary: 'Reading and Writing, plus Math.', detail: 'Digital SAT practice', tags: ['Reading & Writing', 'Math'] },
  { id: 'ACT', title: 'ACT', summary: 'Practice every core ACT section.', detail: 'English · Math · Reading · Science', tags: ['English', 'Math', 'Reading', 'Science'] },
  { id: 'ACT 2', title: 'ACT 2', summary: 'Subject-focused preparation.', detail: 'Explore subject tests', tags: ['Math 1', 'Math 2', 'Biology', 'Chemistry'] },
  { id: 'AP', title: 'AP', summary: 'Review by AP course and subject.', detail: 'Advanced Placement', tags: ['Explore subjects'] },
];

const QUESTIONS = [
  { id: 1, exam: 'SAT', section: 'Math', topic: 'Linear equations', level: 'Easy', prompt: 'If 3x + 5 = 20, what is the value of x?', choices: ['3', '5', '7', '15'], answer: 1, explanation: 'Subtract 5 from both sides to get 3x = 15. Divide both sides by 3, so x = 5.' },
  { id: 2, exam: 'SAT', section: 'Reading & Writing', topic: 'Words in context', level: 'Medium', prompt: 'In a passage, the word “tentative” most nearly means…', choices: ['certain', 'provisional', 'unpopular', 'detailed'], answer: 1, explanation: 'Tentative means not final or fixed. Provisional is the closest choice.' },
  { id: 3, exam: 'SAT', section: 'Math', topic: 'Functions', level: 'Medium', prompt: 'For f(x) = 2x + 7, what is the value of f(4)?', choices: ['11', '14', '15', '18'], answer: 2, explanation: 'Substitute 4 for x: f(4) = 2(4) + 7 = 15.' },
  { id: 4, exam: 'ACT', section: 'Math', topic: 'Linear functions', level: 'Easy', prompt: 'What is the slope of the line y = 4x − 2?', choices: ['−2', '2', '4', '−4'], answer: 2, explanation: 'In slope-intercept form y = mx + b, the slope is the coefficient of x, which is 4.' },
  { id: 5, exam: 'ACT', section: 'Science', topic: 'Data interpretation', level: 'Medium', prompt: 'Which graph is generally most useful for comparing values across separate categories?', choices: ['Bar graph', 'Flowchart', 'Map key', 'Timeline'], answer: 0, explanation: 'A bar graph makes comparisons among distinct categories easy to see.' },
  { id: 6, exam: 'SAT', section: 'Reading & Writing', topic: 'Sentence boundaries', level: 'Easy', prompt: 'Which choice correctly completes the sentence? The evidence was incomplete, _____ the researchers delayed their conclusion.', choices: ['however', 'so', 'for example', 'meanwhile'], answer: 1, explanation: 'The second clause gives the result of the incomplete evidence, so “so” expresses the logical relationship.' },
];

const LESSONS = [
  { id: 'boundaries', category: 'Grammar', minutes: 16, title: 'Sentence boundaries', description: 'Find the sentence’s core, then connect its parts with punctuation that fits.', focus: 'Identify independent clauses before choosing punctuation.', example: 'The experiment ended; the researchers began reviewing the results.', takeaway: 'A semicolon can join two closely related independent clauses. A comma alone cannot join them.' },
  { id: 'commas', category: 'Grammar', minutes: 14, title: 'Commas & extra information', description: 'Decide what belongs to the sentence and what simply adds extra information.', focus: 'Separate essential information from nonessential additions.', example: 'The telescope, which was built in 1920, is still in use.', takeaway: 'Information that can be removed without changing the core identification may need a pair of commas.' },
  { id: 'agreement', category: 'Grammar', minutes: 14, title: 'Subject–verb agreement', description: 'Find the noun that controls the verb, even when other nouns are closer.', focus: 'Match the verb to the true subject, not to a nearby noun.', example: 'The collection of letters offers a glimpse into the past.', takeaway: 'The subject is “collection,” which is singular. The phrase “of letters” does not change the subject.' },
  { id: 'tense', category: 'Grammar', minutes: 16, title: 'Verb tense & sentence structure', description: 'Use timeline clues and sentence structure to choose the right verb form.', focus: 'Keep verb tense consistent with the timeline and clause structure.', example: 'By the time the lecture began, the students had already arrived.', takeaway: 'Use the past perfect to show an action completed before another past action.' },
  { id: 'modifiers', category: 'Grammar', minutes: 14, title: 'Modifiers & logical comparisons', description: 'Attach descriptions to the right thing and keep comparisons logically balanced.', focus: 'Place descriptive phrases beside the words they modify.', example: 'After reviewing the data, the scientists revised the model.', takeaway: 'The scientists reviewed the data. Keep the person or thing performing the action clear.' },
  { id: 'pronouns', category: 'Grammar', minutes: 14, title: 'Pronouns & possession', description: 'Trace a pronoun to its noun and distinguish plural forms, possessives, and contractions.', focus: 'Make every pronoun reference clear and grammatically consistent.', example: 'The committee announced its decision after the meeting.', takeaway: '“Its” is possessive. “It’s” means “it is” or “it has.”' },
  { id: 'transitions', category: 'Expression', minutes: 14, title: 'Transitions by relationship', description: 'Describe the connection between two ideas before choosing a transition.', focus: 'Decide whether the ideas contrast, continue, cause, or illustrate.', example: 'The first method was inexpensive. However, it was less precise.', takeaway: 'Choose a transition for the logical relationship, not because it simply sounds formal.' },
  { id: 'context', category: 'Reading', minutes: 14, title: 'Words in context', description: 'Predict a word’s meaning from nearby clues, then test every answer against the passage.', focus: 'Replace the tested word with your own prediction before checking choices.', example: 'The result was tentative, so the team avoided making a final claim.', takeaway: 'The surrounding sentence signals uncertainty. The best choice should preserve that meaning.' },
  { id: 'main-idea', category: 'Reading', minutes: 18, title: 'Main idea & inference', description: 'Separate what a passage mainly says from what its evidence allows you to conclude.', focus: 'Base an inference on evidence that is actually present.', example: 'A researcher repeats a trial and reports similar results.', takeaway: 'You may infer that the result is more consistent, but not that every future trial must match.' },
  { id: 'evidence', category: 'Reading', minutes: 18, title: 'Command of evidence', description: 'Turn a claim into an evidence test and read data with its labels and limits.', focus: 'Match the claim to the exact line, result, or data point that supports it.', example: 'A chart shows the value rising from 12 to 18 over two years.', takeaway: 'The chart supports an increase of 6 units; do not infer a cause that the chart does not show.' },
  { id: 'structure', category: 'Reading', minutes: 14, title: 'Text structure & purpose', description: 'Explain what a sentence does in an argument and how the passage’s parts work together.', focus: 'Identify each sentence’s role: claim, evidence, contrast, example, or conclusion.', example: 'The author presents a common explanation, then introduces evidence that challenges it.', takeaway: 'The second part functions as a counterpoint, not merely as another example.' },
  { id: 'cross-text', category: 'Reading', minutes: 18, title: 'Cross-text connections', description: 'Compare two precise claims and predict how one author would respond to the other.', focus: 'Summarize each author’s position before comparing them.', example: 'One author values speed; another argues that accuracy deserves priority.', takeaway: 'A supported comparison should explain the exact point of agreement or disagreement.' },
  { id: 'synthesis', category: 'Expression', minutes: 14, title: 'Rhetorical synthesis', description: 'Turn the writer’s goal into a checklist and use only notes that meet it.', focus: 'Select information based on the stated rhetorical goal.', example: 'A student must introduce a scientist and explain the purpose of a study.', takeaway: 'Choose the note that addresses both parts of the goal, without adding unrelated details.' },
  { id: 'pacing', category: 'Strategy', minutes: 12, title: 'Reading & Writing pacing strategy', description: 'Build a flexible module plan and know what to do when a question stalls.', focus: 'Protect time for questions you can solve confidently.', example: 'A difficult question is taking longer than expected, while several shorter questions remain.', takeaway: 'Make a best-supported choice, mark the item when possible, and return if time allows.' },
  { id: 'systems', category: 'Math', minutes: 14, title: 'Systems of linear equations', description: 'Solve two-equation systems and recognize how many solutions a system has.', focus: 'Use substitution or elimination and interpret the resulting equations.', example: 'x + y = 9 and x − y = 3. Adding gives 2x = 12, so x = 6 and y = 3.', takeaway: 'A unique solution is the ordered pair that satisfies both equations.' },
  { id: 'quadratics', category: 'Math', minutes: 16, title: 'Quadratic & exponential functions', description: 'Read a function’s form to identify the feature a question asks about.', focus: 'Recognize the structure of quadratic and exponential expressions.', example: 'In y = (x − 2)² + 5, the vertex is (2, 5).', takeaway: 'Vertex form y = a(x − h)² + k reveals the vertex (h, k).' },
  { id: 'percentages', category: 'Math', minutes: 14, title: 'Percentages & data', description: 'Track the base of every percent and see how changes affect mean and median.', focus: 'Identify the original quantity before calculating a percent change.', example: 'A value rises from 80 to 100. The increase is 20, which is 25% of 80.', takeaway: 'Percent change is measured relative to the original value.' },
  { id: 'circles', category: 'Math', minutes: 16, title: 'Circles', description: 'Use the equation of a circle and reason about arcs, sectors, and tangents.', focus: 'Read the center and radius from standard circle form.', example: '(x − 3)² + (y + 2)² = 25 has center (3, −2) and radius 5.', takeaway: 'In (x − h)² + (y − k)² = r², the center is (h, k).' },
];

const RULE_QUESTIONS = [
  { prompt: 'Which sentence is correctly punctuated?', choices: ['The results were clear, the team published them.', 'The results were clear; the team published them.', 'The results were clear the team published them.', 'The results were clear; and the team published them.'], answer: 1, explanation: 'Both sides are independent clauses, so a semicolon can join them.' },
  { prompt: 'Choose the verb that agrees with the subject: “The list of required readings _____ on the desk.”', choices: ['are', 'were', 'is', 'have been'], answer: 2, explanation: 'The subject is “list,” which is singular. “Of required readings” is a modifying phrase.' },
  { prompt: 'Which transition best signals a contrast?', choices: ['Furthermore', 'For instance', 'Nevertheless', 'Similarly'], answer: 2, explanation: '“Nevertheless” signals that the second idea contrasts with an expectation from the first.' },
];

const WORDS = [
  { word: 'Abate', part: 'verb', theme: 'Change & intensity', meaning: 'To become less intense or widespread.', example: 'The storm began to abate before sunrise.', ipa: '/əˈbeɪt/' },
  { word: 'Candid', part: 'adjective', theme: 'Communication', meaning: 'Truthful and straightforward; frank.', example: 'Her candid feedback helped the team improve.', ipa: '/ˈkændɪd/' },
  { word: 'Diligent', part: 'adjective', theme: 'Character & effort', meaning: 'Showing careful and persistent effort.', example: 'A diligent review revealed the small error.', ipa: '/ˈdɪlɪdʒənt/' },
  { word: 'Corroborate', part: 'verb', theme: 'Evidence & argument', meaning: 'To confirm something with additional evidence.', example: 'A second study helped corroborate the original finding.', ipa: '/kəˈrɑːbəˌreɪt/' },
  { word: 'Substantiate', part: 'verb', theme: 'Evidence & argument', meaning: 'To support a claim with facts or evidence.', example: 'The researcher used additional data to substantiate the claim.', ipa: '/səbˈstænʃiˌeɪt/' },
  { word: 'Refute', part: 'verb', theme: 'Evidence & argument', meaning: 'To show that a statement or claim is false.', example: 'The new results appeared to refute the earlier theory.', ipa: '/rɪˈfjuːt/' },
  { word: 'Concede', part: 'verb', theme: 'Communication', meaning: 'To acknowledge that something is true or valid.', example: 'The author concedes that the method has limitations.', ipa: '/kənˈsiːd/' },
  { word: 'Underscore', part: 'verb', theme: 'Communication', meaning: 'To emphasize the importance of something.', example: 'The findings underscore the need for further research.', ipa: '/ˌʌndərˈskɔːr/' },
  { word: 'Tentative', part: 'adjective', theme: 'Certainty & nuance', meaning: 'Provisional and open to revision.', example: 'The team reached a tentative conclusion after one trial.', ipa: '/ˈtɛntətɪv/' },
  { word: 'Plausible', part: 'adjective', theme: 'Certainty & nuance', meaning: 'Reasonable enough to be believable.', example: 'The explanation was plausible but needed more evidence.', ipa: '/ˈplɔːzəbəl/' },
];

const CATEGORIES = ['All lessons', 'Grammar', 'Reading', 'Expression', 'Strategy', 'Math'];
const LEARN_TABS = ['Lessons', 'Rule Lab', 'Math & Desmos', 'Resources', 'Word workshop'];

function App() {
  const [page, setPage] = useState('Home');
  const [learnTab, setLearnTab] = useState('Lessons');
  const [lessonCategory, setLessonCategory] = useState('All lessons');
  const [activeLesson, setActiveLesson] = useState(null);
  const [exam, setExam] = useState('SAT');
  const [section, setSection] = useState('All sections');
  const [level, setLevel] = useState('All levels');
  const [query, setQuery] = useState('');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [wordQuery, setWordQuery] = useState('');
  const [wordTheme, setWordTheme] = useState('All themes');
  const [activeWord, setActiveWord] = useState('Corroborate');
  const [savedWords, setSavedWords] = useState([]);
  const [exploredWords, setExploredWords] = useState([]);
  const [wordQuizAnswers, setWordQuizAnswers] = useState({});
  const [wordQuizSubmitted, setWordQuizSubmitted] = useState(false);
  const [ruleIndex, setRuleIndex] = useState(0);
  const [ruleAnswer, setRuleAnswer] = useState(null);
  const [ruleRevealed, setRuleRevealed] = useState(false);
  const [mockStarted, setMockStarted] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [mockAnswers, setMockAnswers] = useState({});
  const [mockSeconds, setMockSeconds] = useState(8 * 60);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [authMode, setAuthMode] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [pronunciation, setPronunciation] = useState({ loading: false, ipa: '', audioUrl: '', accent: '', error: '', source: '' });
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioRef = useRef(null);

  const filteredQuestions = useMemo(() => QUESTIONS.filter((item) =>
    (exam === 'All' || item.exam === exam) &&
    (section === 'All sections' || item.section === section) &&
    (level === 'All levels' || item.level === level) &&
    (item.prompt + ' ' + item.topic).toLowerCase().includes(query.toLowerCase())
  ), [exam, section, level, query]);
  const currentQuestion = filteredQuestions[Math.min(questionIndex, Math.max(0, filteredQuestions.length - 1))];
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.entries(answers).filter(([id, choice]) => QUESTIONS.find((item) => item.id === Number(id))?.answer === choice).length;
  const activeWordData = WORDS.find((item) => item.word === activeWord) || WORDS[0];
  const filteredWords = WORDS.filter((item) =>
    (wordTheme === 'All themes' || item.theme === wordTheme) &&
    (item.word + ' ' + item.meaning + ' ' + item.theme).toLowerCase().includes(wordQuery.toLowerCase())
  );
  const themes = ['All themes', ...new Set(WORDS.map((item) => item.theme))];
  const mockQuestions = QUESTIONS.slice(0, 4);
  const mockCorrect = Object.entries(mockAnswers).filter(([id, choice]) => mockQuestions.find((item) => item.id === Number(id))?.answer === choice).length;

  useEffect(() => {
    let cancelled = false;
    const word = activeWordData.word;
    setPronunciation({ loading: true, ipa: activeWordData.ipa, audioUrl: '', accent: '', error: '', source: '' });
    setAudioPlaying(false);
    fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word.toLowerCase()))
      .then((response) => { if (!response.ok) throw new Error('No dictionary response'); return response.json(); })
      .then((entries) => {
        if (cancelled) return;
        const entry = Array.isArray(entries) ? entries.find((item) => item.word?.toLowerCase() === word.toLowerCase()) || entries[0] : null;
        const phonetics = (entry?.phonetics || []).filter(Boolean);
        const withAudio = phonetics.filter((item) => typeof item.audio === 'string' && item.audio.trim());
        const usAudio = withAudio.find((item) => /(^|[_-])us([_.-]|$)/i.test(item.audio));
        const selectedAudio = usAudio || withAudio[0];
        const audioUrl = selectedAudio?.audio ? (selectedAudio.audio.startsWith('//') ? 'https:' + selectedAudio.audio : selectedAudio.audio) : '';
        const ipa = phonetics.find((item) => item.text)?.text || entry?.phonetic || activeWordData.ipa;
        const accent = selectedAudio ? (usAudio ? 'US dictionary recording' : 'Available dictionary recording') : '';
        setPronunciation({ loading: false, ipa, audioUrl, accent, error: audioUrl ? '' : 'No audio recording is available for this entry. The phonetic guide is shown instead.', source: entry?.sourceUrls?.[0] || 'https://dictionaryapi.dev/' });
      })
      .catch(() => {
        if (!cancelled) setPronunciation({ loading: false, ipa: activeWordData.ipa, audioUrl: '', accent: '', error: 'Dictionary audio could not be retrieved. No synthetic voice will be substituted.', source: 'https://dictionaryapi.dev/' });
      });
    return () => { cancelled = true; };
  }, [activeWordData.word, activeWordData.ipa]);

  useEffect(() => () => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
  }, []);

  useEffect(() => {
    if (!mockStarted || mockSubmitted || page !== 'Mock exams') return undefined;
    const timer = window.setInterval(() => setMockSeconds((seconds) => {
      if (seconds <= 1) { window.clearInterval(timer); setMockSubmitted(true); return 0; }
      return seconds - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [mockStarted, mockSubmitted, page]);

  const navigate = (nextPage) => {
    setPage(nextPage);
    setMobileMenu(false);
    setAuthMode(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLearn = (tab = 'Lessons') => {
    setLearnTab(tab);
    navigate('Learn');
  };

  const playPronunciation = async () => {
    if (!pronunciation.audioUrl) return;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    const audio = new Audio(pronunciation.audioUrl);
    audioRef.current = audio;
    audio.onplaying = () => setAudioPlaying(true);
    audio.onended = () => setAudioPlaying(false);
    audio.onerror = () => { setAudioPlaying(false); setPronunciation((value) => ({ ...value, error: 'The dictionary recording could not be played.' })); };
    try { await audio.play(); } catch { setAudioPlaying(false); setPronunciation((value) => ({ ...value, error: 'Your browser could not play the dictionary recording.' })); }
  };

  const startMock = () => {
    setMockStarted(true); setMockSubmitted(false); setMockAnswers({}); setMockSeconds(8 * 60);
  };

  const submitWordQuiz = () => {
    setWordQuizSubmitted(true);
    const completed = Object.keys(wordQuizAnswers).map((index) => WORDS[Number(index)]?.word).filter(Boolean);
    setExploredWords((existing) => [...new Set([...existing, ...completed])]);
  };

  const topNav = [
    { label: 'Practice', action: () => navigate('Practice') },
    { label: 'Mock exams', action: () => navigate('Mock exams') },
    { label: 'Lessons', action: () => openLearn('Lessons') },
    { label: 'Word workshop', action: () => openLearn('Word workshop') },
  ];

  return (
    <div className="site-shell">
      <header className="site-header">
        <button className="brand" onClick={() => navigate('Home')} aria-label="Mr Mustafa Academy home">
          <span className="brand-mark">M</span>
          <span className="brand-lockup"><b>MR MUSTAFA</b><small>ACADEMY</small></span>
        </button>
        <button className="mobile-nav-toggle" aria-label="Open navigation" onClick={() => setMobileMenu((open) => !open)}>{mobileMenu ? <X size={20} /> : <Menu size={20} />}</button>
        <nav className={mobileMenu ? 'header-nav open' : 'header-nav'}>
          {topNav.map((item) => <button key={item.label} onClick={item.action} className={(page === 'Practice' && item.label === 'Practice') || (page === 'Mock exams' && item.label === 'Mock exams') || (page === 'Learn' && ((learnTab === 'Lessons' && item.label === 'Lessons') || (learnTab === 'Word workshop' && item.label === 'Word workshop'))) ? 'active' : ''}>{item.label}</button>)}
        </nav>
        <div className="header-auth">
          <button className="login-button" onClick={() => { setAuthMode('Log in'); setAuthMessage(''); }}>Log in</button>
          <button className="signup-button" onClick={() => { setAuthMode('Sign up'); setAuthMessage(''); }}>Sign up</button>
        </div>
      </header>

      <main className="main-content">
        {page === 'Home' && <HomePage
          onPractice={() => navigate('Practice')}
          onMock={() => navigate('Mock exams')}
          onLessons={() => openLearn('Lessons')}
          onWords={() => openLearn('Word workshop')}
        />}

        {page === 'Practice' && <section className="page-section">
          <div className="page-heading">
            <div><span className="eyebrow">QUESTION BANK</span><h1>Practice by <em>skill.</em></h1><p>Choose a test, section, and difficulty. Review the reasoning after each answer.</p></div>
            <div className="heading-stat"><BookOpen size={19}/><span><b>{QUESTIONS.length}</b><small>sample questions</small></span></div>
          </div>
          <div className="practice-toolbar">
            <div className="exam-pills">{['SAT', 'ACT', 'ACT 2', 'AP', 'All'].map((item) => <button key={item} className={exam === item ? 'selected' : ''} onClick={() => { setExam(item); setQuestionIndex(0); }}>{item}</button>)}</div>
            <div className="filter-row">
              <label className="search-field"><Search size={16}/><input placeholder="Search questions or skills…" value={query} onChange={(event) => { setQuery(event.target.value); setQuestionIndex(0); }}/></label>
              <select value={section} onChange={(event) => { setSection(event.target.value); setQuestionIndex(0); }}><option>All sections</option>{['Math', 'Reading & Writing', 'English', 'Reading', 'Science'].map((item) => <option key={item}>{item}</option>)}</select>
              <select value={level} onChange={(event) => { setLevel(event.target.value); setQuestionIndex(0); }}><option>All levels</option>{['Easy', 'Medium', 'Hard'].map((item) => <option key={item}>{item}</option>)}</select>
            </div>
          </div>
          <div className="practice-grid">
            <section className="question-card">
              {currentQuestion ? <>
                <div className="question-header"><div><span className="eyebrow">{currentQuestion.exam} · {currentQuestion.section}</span><h2>{currentQuestion.topic}</h2></div><button className={bookmarks.includes(currentQuestion.id) ? 'icon-action saved' : 'icon-action'} aria-label="Save question" onClick={() => setBookmarks((items) => items.includes(currentQuestion.id) ? items.filter((id) => id !== currentQuestion.id) : [...items, currentQuestion.id])}><Bookmark size={18}/></button></div>
                <div className="question-meta"><span>{currentQuestion.level}</span><span>Question {questionIndex + 1} of {filteredQuestions.length}</span></div>
                <p className="question-text">{currentQuestion.prompt}</p>
                <div className="answer-options">{currentQuestion.choices.map((choice, index) => <button key={choice} className={'answer-option ' + (answers[currentQuestion.id] === index ? 'chosen ' : '') + (revealed[currentQuestion.id] && index === currentQuestion.answer ? 'correct ' : '') + (revealed[currentQuestion.id] && answers[currentQuestion.id] === index && index !== currentQuestion.answer ? 'incorrect' : '')} onClick={() => !revealed[currentQuestion.id] && setAnswers((items) => ({ ...items, [currentQuestion.id]: index }))}><span>{String.fromCharCode(65 + index)}</span>{choice}{revealed[currentQuestion.id] && index === currentQuestion.answer && <Check size={17}/>}</button>)}</div>
                {revealed[currentQuestion.id] && <div className="explanation"><b>{answers[currentQuestion.id] === currentQuestion.answer ? 'Correct — well done.' : 'Review the reasoning'}</b><p>{currentQuestion.explanation}</p></div>}
                <div className="question-footer"><button className="outline-button" disabled={questionIndex === 0} onClick={() => setQuestionIndex((value) => value - 1)}><ArrowLeft size={15}/> Previous</button>{!revealed[currentQuestion.id] ? <button className="primary-button" disabled={answers[currentQuestion.id] === undefined} onClick={() => setRevealed((items) => ({ ...items, [currentQuestion.id]: true }))}>Check answer <Check size={15}/></button> : <button className="primary-button" disabled={questionIndex >= filteredQuestions.length - 1} onClick={() => setQuestionIndex((value) => value + 1)}>Next question <ArrowRight size={15}/></button>}</div>
              </> : <div className="empty-state"><Search size={22}/><b>No questions match those filters.</b><span>Try a different exam, section, or search term.</span></div>}
            </section>
            <aside className="practice-aside">
              <div className="aside-card"><span className="eyebrow">YOUR SESSION</span><h3>Practice progress</h3><div className="progress-number"><b>{answeredCount}</b><span>answered</span></div><div className="aside-stat"><span>Correct answers</span><b>{correctCount}</b></div><div className="aside-stat"><span>Saved questions</span><b>{bookmarks.length}</b></div></div>
              <div className="aside-card soft"><Sparkles size={18}/><b>Review with intention.</b><p>Read the explanation and identify the exact step that makes the answer work.</p></div>
            </aside>
          </div>
        </section>}

        {page === 'Mock exams' && <section className="page-section">
          <div className="page-heading">
            <div><span className="eyebrow">TEST CENTER</span><h1>Mock exams. <em>One clear goal.</em></h1><p>Practice working through a set under a time limit, then review your results.</p></div>
            <div className="heading-stat"><Clock3 size={19}/><span><b>8:00</b><small>sample mini mock</small></span></div>
          </div>
          {!mockStarted ? <div className="mock-intro-grid">
            <div className="mock-feature-card"><span className="mock-icon"><FileText size={22}/></span><span className="eyebrow">SAMPLE EXAM</span><h2>Mini practice exam</h2><p>A short, four-question demonstration of the timed test experience.</p><div className="mock-facts"><span><ListChecks size={15}/> 4 sample questions</span><span><Clock3 size={15}/> 8 minutes</span><span><ChartNoAxesColumnIncreasing size={15}/> Review your result</span></div><button className="primary-button" onClick={startMock}>Start mini mock <ArrowRight size={16}/></button></div>
            <div className="mock-guidance"><h3>Before you begin</h3><ul><li>Choose the best answer for each question.</li><li>You can move between questions while the timer runs.</li><li>Submit your answers to see a score and explanations.</li></ul><p className="demo-disclaimer">This is a demonstration exam, not a full-length official SAT or ACT and not a reliable score prediction.</p></div>
          </div> : !mockSubmitted ? <div className="mock-test">
            <div className="mock-test-top"><div><span className="eyebrow">MINI MOCK · SAMPLE ONLY</span><h2>Question set</h2></div><div className="timer-chip"><Clock3 size={16}/>{Math.floor(mockSeconds / 60).toString().padStart(2, '0')}:{(mockSeconds % 60).toString().padStart(2, '0')}</div></div>
            <div className="mock-progress-track"><span style={{ width: (Object.keys(mockAnswers).length / mockQuestions.length * 100) + '%' }}/></div>
            <div className="mock-question-grid">{mockQuestions.map((item, index) => <button key={item.id} className={Object.prototype.hasOwnProperty.call(mockAnswers, item.id) ? 'mock-number done' : 'mock-number'} onClick={() => document.getElementById('mock-q-' + item.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{index + 1}</button>)}</div>
            {mockQuestions.map((item, index) => <article className="mock-question" id={'mock-q-' + item.id} key={item.id}><span className="eyebrow">QUESTION {index + 1} · {item.exam} {item.section}</span><p>{item.prompt}</p><div className="mock-options">{item.choices.map((choice, choiceIndex) => <button key={choice} className={mockAnswers[item.id] === choiceIndex ? 'selected' : ''} onClick={() => setMockAnswers((values) => ({ ...values, [item.id]: choiceIndex }))}><span>{String.fromCharCode(65 + choiceIndex)}</span>{choice}</button>)}</div></article>)}
            <div className="mock-submit-row"><span>{Object.keys(mockAnswers).length} of {mockQuestions.length} answered</span><button className="primary-button" onClick={() => setMockSubmitted(true)}>Submit mini mock <Check size={15}/></button></div>
          </div> : <div className="mock-results">
            <span className="result-icon"><Trophy size={25}/></span><span className="eyebrow">MINI MOCK COMPLETE</span><h2>{mockCorrect} / {mockQuestions.length} correct</h2><p>You answered {Object.keys(mockAnswers).length} of {mockQuestions.length} questions. Review the explanations below.</p>
            <div className="result-list">{mockQuestions.map((item, index) => <div key={item.id}><span className={mockAnswers[item.id] === item.answer ? 'result-check pass' : 'result-check'}>{mockAnswers[item.id] === item.answer ? <Check size={14}/> : <X size={14}/>}</span><section><b>Question {index + 1}</b><p>{item.explanation}</p></section></div>)}</div>
            <button className="primary-button" onClick={startMock}><RotateCcw size={15}/> Try again</button>
            <p className="demo-disclaimer">This result reflects only these four sample questions. It is not an official score estimate.</p>
          </div>}
        </section>}

        {page === 'Learn' && <section className="page-section learn-page">
          <div className="page-heading learn-heading">
            <div><span className="eyebrow">LESSONS & STUDY TOOLS</span><h1>Understand it. <em>Then solve it.</em></h1><p>Clear teaching, repeatable methods, and step-by-step examples. Practice independently and learn why each answer works.</p></div>
          </div>
          <div className="learn-tabs">{LEARN_TABS.map((tab) => <button key={tab} className={learnTab === tab ? 'selected' : ''} onClick={() => setLearnTab(tab)}>{tab}</button>)}</div>

          {learnTab === 'Lessons' && <>
            <div className="learn-intro-row"><div><span className="eyebrow">LESSON LIBRARY</span><h2>Understand why. Know what to do.</h2><p>Follow the sequence or choose the skill you need.</p></div><div className="lesson-total"><b>{LESSONS.length}</b><span>lesson outlines</span></div></div>
            <div className="category-tabs">{CATEGORIES.map((category) => <button key={category} className={lessonCategory === category ? 'selected' : ''} onClick={() => setLessonCategory(category)}>{category}</button>)}</div>
            <div className="lesson-list">{LESSONS.filter((item) => lessonCategory === 'All lessons' || item.category === lessonCategory).map((lesson, index) => <button key={lesson.id} className="lesson-row" onClick={() => setActiveLesson(lesson)}><span className="lesson-index">{String(LESSONS.indexOf(lesson) + 1).padStart(2, '0')}</span><span className="lesson-main"><span className="lesson-category">{lesson.category}</span><b>{lesson.title}</b><small>{lesson.description}</small></span><span className="lesson-time"><Clock3 size={13}/>{lesson.minutes} min</span><ArrowRight className="lesson-arrow" size={17}/></button>)}</div>
            <div className="library-note"><BookOpenCheck size={18}/><p><b>Learn, practice, review.</b><span>This build includes lesson outlines and short previews. The full original lesson set and all worked examples are not imported yet.</span></p></div>
          </>}

          {learnTab === 'Rule Lab' && <RuleLab
            index={ruleIndex} answer={ruleAnswer} revealed={ruleRevealed}
            onAnswer={setRuleAnswer} onCheck={() => setRuleRevealed(true)}
            onNext={() => { setRuleIndex((value) => (value + 1) % RULE_QUESTIONS.length); setRuleAnswer(null); setRuleRevealed(false); }}
          />}

          {learnTab === 'Math & Desmos' && <MathDesmos />}

          {learnTab === 'Resources' && <Resources />}

          {learnTab === 'Word workshop' && <WordWorkshop
            words={filteredWords} allWords={WORDS} themes={themes} theme={wordTheme} setTheme={setWordTheme}
            query={wordQuery} setQuery={setWordQuery} active={activeWordData} setActive={setActiveWord}
            pronunciation={pronunciation} onListen={playPronunciation} audioPlaying={audioPlaying}
            savedWords={savedWords} setSavedWords={setSavedWords}
            exploredWords={exploredWords} wordQuizAnswers={wordQuizAnswers}
            setWordQuizAnswers={setWordQuizAnswers} submitted={wordQuizSubmitted}
            onSubmitQuiz={submitWordQuiz} onResetQuiz={() => { setWordQuizAnswers({}); setWordQuizSubmitted(false); }}
          />}
        </section>}

        {page === 'Dashboard' && <section className="page-section">
          <div className="page-heading"><div><span className="eyebrow">YOUR DASHBOARD</span><h1>Progress you can <em>build on.</em></h1><p>A snapshot of your practice in this browser session.</p></div></div>
          <div className="dashboard-grid"><div><Target size={18}/><b>{answeredCount}</b><span>Questions answered</span></div><div><Trophy size={18}/><b>{correctCount}</b><span>Correct answers</span></div><div><BookmarkCheck size={18}/><b>{bookmarks.length + savedWords.length}</b><span>Saved for review</span></div><div><BookOpen size={18}/><b>{exploredWords.length}</b><span>Words explored</span></div></div>
          <div className="dashboard-note"><GraduationCap size={24}/><div><b>Keep a steady rhythm.</b><p>Progress is stored in this browser session for this preview. An account and database still need to be connected for cross-device history.</p><button className="text-link" onClick={() => navigate('Practice')}>Continue practicing <ArrowRight size={14}/></button></div></div>
        </section>}
      </main>

      <footer className="site-footer"><button className="footer-brand" onClick={() => navigate('Home')}>MR MUSTAFA ACADEMY</button><span>Independent exam preparation workspace.</span><button className="footer-link" onClick={() => navigate('Dashboard')}>My dashboard</button></footer>

      {activeLesson && <div className="modal-backdrop" onClick={() => setActiveLesson(null)}><section className="lesson-modal" role="dialog" aria-modal="true" aria-label={activeLesson.title} onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setActiveLesson(null)} aria-label="Close lesson"><X size={19}/></button><span className="eyebrow">{activeLesson.category} · {activeLesson.minutes} MIN</span><h2>{activeLesson.title}</h2><p className="lesson-modal-desc">{activeLesson.description}</p><div className="lesson-focus"><b>Key idea</b><p>{activeLesson.focus}</p></div><h3>Worked example</h3><blockquote>{activeLesson.example}</blockquote><div className="lesson-takeaway"><Sparkles size={17}/><p><b>Take this with you</b><span>{activeLesson.takeaway}</span></p></div><button className="primary-button" onClick={() => { setActiveLesson(null); navigate('Practice'); }}>{'Practice questions'} <ArrowRight size={15}/></button><p className="demo-disclaimer">This is a short lesson preview, not the full lesson content.</p></section></div>}

      {authMode && <div className="modal-backdrop" onClick={() => setAuthMode(null)}><section className="auth-modal" role="dialog" aria-modal="true" aria-label={authMode} onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setAuthMode(null)} aria-label="Close"><X size={19}/></button><span className="eyebrow">MR MUSTAFA ACADEMY</span><h2>{authMode}</h2><p>Account access will be available after authentication is connected.</p><label>Email address<input type="email" placeholder="you@example.com" /></label><label>Password<input type="password" placeholder="Enter password" /></label><button className="primary-button full-width" onClick={() => setAuthMessage('This is a visual preview. Sign-in and account creation are not connected yet.')}>{authMode === 'Log in' ? 'Log in' : 'Create account'}</button>{authMessage && <p className="auth-message">{authMessage}</p>}<button className="text-link auth-switch" onClick={() => { setAuthMode(authMode === 'Log in' ? 'Sign up' : 'Log in'); setAuthMessage(''); }}>{authMode === 'Log in' ? 'Need an account? Sign up' : 'Already registered? Log in'}</button></section></div>}
    </div>
  );
}

function HomePage({ onPractice, onMock, onLessons, onWords }) {
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const demo = { prompt: 'The collection of handwritten letters _____ a glimpse into the scientist’s early life.', choices: ['offer', 'offers', 'have offered', 'are offering'], answer: 1, explanation: '“Collection” is the singular subject. The phrase “of handwritten letters” does not change the subject, so the singular verb “offers” is correct.' };
  return <>
    <section className="home-hero">
      <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot"/> YOUR STUDY SPACE</span><h1>Prepare with focus.<br/><em>Make real progress.</em></h1><p>SAT practice, lessons, and mini mock exams in one organized study space. Build a skill, practice it, and understand every answer.</p><div className="hero-cta-row"><button className="primary-button" onClick={onPractice}>Start practicing <ArrowRight size={16}/></button><button className="outline-button" onClick={onMock}>Take a mini mock <ArrowRight size={15}/></button></div><div className="hero-quick-links"><span><Check size={14}/> SAT · ACT · ACT 2 · AP</span><span><Check size={14}/> Practice at your own pace</span></div></div>
      <div className="hero-question-card"><div className="try-question-head"><span><span className="live-dot"/> TRY A QUESTION</span><span>READING & WRITING</span></div><div className="try-question-body"><span className="question-skill">Grammar · Subject–verb agreement</span><p>{demo.prompt}</p><small>Which choice follows Standard English conventions?</small><div className="try-choices">{demo.choices.map((choice, index) => <button key={choice} className={(selected === index ? 'chosen ' : '') + (checked && index === demo.answer ? 'right ' : '') + (checked && selected === index && index !== demo.answer ? 'wrong' : '')} onClick={() => !checked && setSelected(index)}><span>{String.fromCharCode(65 + index)}</span>{choice}{checked && index === demo.answer && <Check size={15}/>}</button>)}</div>{checked && <div className="try-feedback"><Check size={15}/><span>{demo.explanation}</span></div>}<div className="try-question-footer">{checked ? <button className="text-link" onClick={() => { setSelected(null); setChecked(false); }}>Try again <RotateCcw size={14}/></button> : <button className="primary-button" disabled={selected === null} onClick={() => setChecked(true)}>Check answer <ArrowRight size={15}/></button>}</div></div></div>
    </section>
    <section className="home-exam-section"><div className="section-heading"><div><span className="eyebrow">CHOOSE YOUR EXAM</span><h2>What are you preparing for?</h2></div><button className="text-link" onClick={onPractice}>Browse practice <ArrowRight size={15}/></button></div><div className="exam-cards">{EXAMS.map((exam) => <button key={exam.id} className="exam-tile" onClick={onPractice}><span className="exam-tile-mark">{exam.id === 'ACT 2' ? 'II' : exam.id}</span><span className="exam-tile-arrow"><ArrowRight size={16}/></span><b>{exam.title}</b><p>{exam.summary}</p><small>{exam.detail}</small></button>)}</div></section>
    <section className="home-lessons-section"><div className="section-heading"><div><span className="eyebrow">LESSONS & PRACTICE</span><h2>Understand the answer. Take the skill with you.</h2></div><button className="text-link" onClick={onLessons}>Explore the lesson library <ArrowRight size={15}/></button></div><div className="three-steps"><article><span>01</span><BookOpen size={21}/><b>Learn the pattern</b><p>Build a clear, repeatable method for approaching each question type.</p></article><article><span>02</span><Target size={21}/><b>Practice with purpose</b><p>Try targeted questions and apply the skill independently.</p></article><article><span>03</span><Trophy size={21}/><b>Review what matters</b><p>Understand why an answer is right or wrong and revisit weak skills.</p></article></div></section>
    <section className="home-word-banner"><div><span className="eyebrow">WORD WORKSHOP</span><h2>Make vocabulary <em>make sense.</em></h2><p>Study words in context, check the meaning, and listen to dictionary recordings when available.</p><button className="primary-button" onClick={onWords}>Explore vocabulary <ArrowRight size={15}/></button></div><div className="word-preview"><span>WORD IN CONTEXT</span><b>corroborate</b><small>verb · evidence & argument</small><p>To confirm something with additional evidence.</p><div><Volume2 size={14}/> Dictionary audio when available</div></div></section>
  </>;
}

function RuleLab({ index, answer, revealed, onAnswer, onCheck, onNext }) {
  const item = RULE_QUESTIONS[index];
  return <div className="rule-lab-panel"><div className="rule-lab-copy"><span className="eyebrow">RULE LAB</span><h2>One rule. One clear decision.</h2><p>Test a grammar or expression rule with a short question, then read the reasoning.</p><div className="rule-metrics"><span><b>03</b><small>sample drills</small></span><span><b>Instant</b><small>feedback</small></span></div></div><div className="rule-question-card"><div className="rule-question-top"><span>DRILL {index + 1} OF {RULE_QUESTIONS.length}</span><span>Grammar & expression</span></div><h3>{item.prompt}</h3><div className="rule-choices">{item.choices.map((choice, choiceIndex) => <button key={choice} className={(answer === choiceIndex ? 'chosen ' : '') + (revealed && choiceIndex === item.answer ? 'correct ' : '') + (revealed && answer === choiceIndex && choiceIndex !== item.answer ? 'incorrect' : '')} onClick={() => !revealed && onAnswer(choiceIndex)}><span>{String.fromCharCode(65 + choiceIndex)}</span>{choice}</button>)}</div>{revealed && <div className="explanation"><b>{answer === item.answer ? 'Correct.' : 'Let’s review the rule.'}</b><p>{item.explanation}</p></div>}<div className="question-footer">{!revealed ? <button className="primary-button" disabled={answer === null} onClick={onCheck}>Check answer <Check size={15}/></button> : <button className="primary-button" onClick={onNext}>Next drill <ArrowRight size={15}/></button>}</div></div></div>;
}

function MathDesmos() {
  return <div className="math-tools-page"><div className="math-tools-intro"><span className="eyebrow">MATH & DESMOS</span><h2>See the math. <em>Understand the graph.</em></h2><p>Use a graph to explore how equations behave, then connect the picture to the algebra.</p></div><div className="math-tools-grid"><article className="math-tool-card"><span className="tool-icon"><Calculator size={20}/></span><h3>Desmos graphing calculator</h3><p>Plot functions, intersections, inequalities, and transformations in an interactive graphing environment.</p><a href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer">Open Desmos <ArrowRight size={15}/></a></article><article className="math-tool-card"><span className="tool-icon"><ChartNoAxesColumnIncreasing size={20}/></span><h3>Read a linear graph</h3><p>For y = 2x + 1, the y-intercept is 1 and the slope is 2. Each step right increases y by 2.</p><div className="linear-graph"><svg viewBox="0 0 320 190" role="img" aria-label="Graph of y equals two x plus one"><defs><pattern id="grid" width="32" height="25" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 25" fill="none" stroke="#e8eee8" strokeWidth="1"/></pattern></defs><rect x="0" y="0" width="320" height="190" fill="url(#grid)"/><path d="M 20 95 H 302 M 160 8 V 178" stroke="#87978b" strokeWidth="1.4"/><path d="M 42 165 L 275 25" stroke="#55765d" strokeWidth="2.7" fill="none"/><circle cx="160" cy="82.5" r="4.5" fill="#55765d"/><text x="169" y="77" fill="#526b57" fontSize="10">1</text><text x="285" y="107" fill="#829086" fontSize="10">x</text><text x="169" y="16" fill="#829086" fontSize="10">y</text></svg></div></article><article className="math-tool-card"><span className="tool-icon"><Sparkles size={20}/></span><h3>Desmos strategy</h3><p>Use the graph to test candidate values, locate intersections, and confirm algebraic results. Keep the question’s exact target in view.</p><button className="text-link" onClick={() => window.open('https://www.desmos.com/calculator', '_blank', 'noopener,noreferrer')}>Practice graphing <ArrowRight size={15}/></button></article></div><p className="demo-disclaimer">The graph above is an illustrative example. The calculator opens on Desmos in a new tab.</p></div>;
}

function Resources() {
  const items = [
    { title: 'Official SAT practice', description: 'Explore official SAT preparation information and practice resources.', url: 'https://satsuite.collegeboard.org/sat/practice-preparation', label: 'College Board' },
    { title: 'Bluebook app', description: 'Learn about the digital testing app and official test-day experience.', url: 'https://bluebook.collegeboard.org/', label: 'Official app' },
    { title: 'Desmos calculator', description: 'Graph functions and explore mathematical relationships.', url: 'https://www.desmos.com/calculator', label: 'Math tool' },
  ];
  return <div className="resources-page"><div className="math-tools-intro"><span className="eyebrow">STUDY RESOURCES</span><h2>Useful tools, <em>in one place.</em></h2><p>A short collection of official and practical resources for your preparation.</p></div><div className="resource-grid">{items.map((item) => <article key={item.title} className="resource-card"><span>{item.label}</span><h3>{item.title}</h3><p>{item.description}</p><a href={item.url} target="_blank" rel="noreferrer">Open resource <ArrowRight size={15}/></a></article>)}</div></div>;
}

function WordWorkshop({ words, allWords, themes, theme, setTheme, query, setQuery, active, setActive, pronunciation, onListen, audioPlaying, savedWords, setSavedWords, exploredWords, wordQuizAnswers, setWordQuizAnswers, submitted, onSubmitQuiz, onResetQuiz }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [reviewMode, setReviewMode] = useState(false);
  const exploredCount = exploredWords.length;
  const dueCount = savedWords.length ? savedWords.length : 0;
  const quizItems = allWords.slice(0, 5);
  const saveWord = () => setSavedWords((items) => items.includes(active.word) ? items.filter((word) => word !== active.word) : [...items, active.word]);
  return <div className="word-workshop-page">
    <div className="word-workshop-heading"><div><span className="eyebrow">WORD WORKSHOP</span><h2>Make vocabulary <em>make sense.</em></h2><p>Build meaning from context, check the definition, and revisit words as you learn them.</p></div><div className="word-count-card"><b>{allWords.length}</b><span>sample words loaded</span></div></div>
    <div className="vocab-progress-strip"><div><b>{exploredCount} / {allWords.length}</b><span>Explored</span></div><div><b>{dueCount}</b><span>Saved to review</span></div><div><b>{Math.max(0, exploredCount - dueCount)}</b><span>Reviewed</span></div></div>
    <div className="word-action-row"><button className={showQuiz ? 'primary-button' : 'outline-button'} onClick={() => { setShowQuiz(true); setReviewMode(false); onResetQuiz(); }}>Learn 5 sample words <ArrowRight size={14}/></button><button className="outline-button" onClick={() => { setShowQuiz(false); setReviewMode(true); }}>Review saved words <BookmarkCheck size={14}/></button></div>
    {showQuiz ? <div className="word-quiz-panel"><div className="word-quiz-heading"><div><span className="eyebrow">WORD PRACTICE</span><h3>Choose the best meaning.</h3></div><button className="icon-action" onClick={() => setShowQuiz(false)}><X size={18}/></button></div>{quizItems.map((item, index) => <article key={item.word} className="word-quiz-item"><span className="eyebrow">WORD {index + 1} · {item.theme}</span><h4>{item.word}</h4><p>{item.example}</p><div className="word-quiz-choices">{[item.meaning, 'To avoid making a decision', 'To repeat information without checking it'].sort((a,b) => a.localeCompare(b)).map((choice, choiceIndex) => <button key={choice} className={wordQuizAnswers[index] === choice ? 'selected' : ''} onClick={() => !submitted && setWordQuizAnswers((values) => ({ ...values, [index]: choice }))}>{String.fromCharCode(65 + choiceIndex)}. {choice}</button>)}</div>{submitted && <p className={wordQuizAnswers[index] === item.meaning ? 'quiz-feedback correct-text' : 'quiz-feedback'}>{wordQuizAnswers[index] === item.meaning ? 'Correct.' : 'Best meaning: ' + item.meaning}</p>}</article>)}<div className="word-quiz-footer">{submitted ? <button className="primary-button" onClick={() => { onResetQuiz(); setShowQuiz(false); }}>Done <Check size={15}/></button> : <button className="primary-button" onClick={onSubmitQuiz}>Check practice <Check size={15}/></button>}</div></div> : reviewMode ? <div className="review-saved-panel"><div className="word-quiz-heading"><div><span className="eyebrow">SPACED REVIEW</span><h3>Your saved words</h3></div><button className="outline-button" onClick={() => setReviewMode(false)}>Back to collection</button></div>{savedWords.length ? allWords.filter((item) => savedWords.includes(item.word)).map((item) => <button className="review-word-row" key={item.word} onClick={() => { setActive(item.word); setReviewMode(false); }}><span><b>{item.word}</b><small>{item.meaning}</small></span><ArrowRight size={15}/></button>) : <div className="empty-state"><BookmarkCheck size={22}/><b>No saved words yet.</b><span>Save a word from its profile to add it here.</span></div>}</div> : <div className="vocabulary-browser">
      <section className="vocabulary-list-panel"><div className="vocabulary-list-title"><b>Find a vocabulary word</b><span>{words.length} shown</span></div><label className="search-field"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a word or meaning…"/></label><label className="theme-select"><span>Vocabulary theme</span><select value={theme} onChange={(event) => setTheme(event.target.value)}>{themes.map((item) => <option key={item}>{item}</option>)}</select></label><div className="vocabulary-word-list">{words.map((item) => <button className={active.word === item.word ? 'selected' : ''} key={item.word} onClick={() => { setActive(item.word); }}><span><b>{item.word}</b><small>{item.theme}</small></span><ArrowRight size={15}/></button>)}{words.length === 0 && <p className="empty-copy">No matching words in this sample list.</p>}</div></section>
      <section className="vocabulary-detail-panel"><div className="vocabulary-detail-top"><span className="eyebrow">{active.theme.toUpperCase()}</span><button className={savedWords.includes(active.word) ? 'icon-action saved' : 'icon-action'} onClick={saveWord} aria-label="Save word"><Bookmark size={18}/></button></div><h3>{active.word}</h3><div className="word-pronunciation-row"><span className="ipa-text">{pronunciation.loading ? 'Loading phonetics…' : pronunciation.ipa || active.ipa}</span><button className="listen-button" disabled={pronunciation.loading || !pronunciation.audioUrl} onClick={onListen}>{audioPlaying ? <Pause size={15}/> : <Volume2 size={15}/>} {audioPlaying ? 'Playing' : 'Listen'}</button></div><small className="audio-status">{pronunciation.loading ? 'Checking dictionary audio…' : pronunciation.accent || 'Phonetic guide'}</small><span className="part-of-speech">{active.part}</span><h4>Meaning</h4><p>{active.meaning}</p><h4>In context</h4><blockquote>{active.example}</blockquote>{pronunciation.error && <div className="audio-error">{pronunciation.error}</div>}<div className="audio-note"><Headphones size={16}/><span>Playback uses a real dictionary recording when available. No browser text-to-speech fallback is used.</span></div>{pronunciation.source && <a className="dictionary-source" href={pronunciation.source} target="_blank" rel="noreferrer">Dictionary source <ArrowRight size={12}/></a>}</section>
    </div>}
    <p className="content-limit-note">This preview contains {allWords.length} sample entries, not the complete vocabulary collection. Full import and review scheduling are not connected yet.</p>
  </div>;
}

export default App;
