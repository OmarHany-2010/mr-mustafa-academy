import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, Bookmark, BookOpen, Check, ChevronDown, Clock3, GraduationCap,
  Headphones, Menu, Search, Sparkles, Target, Trophy, Volume2, X
} from 'lucide-react';

const exams = [
  { id: 'SAT', title: 'SAT', description: 'Reading & Writing and Math practice.', tags: ['Reading & Writing', 'Math'] },
  { id: 'ACT', title: 'ACT', description: 'Build skills across the ACT sections.', tags: ['English', 'Math', 'Reading', 'Science'] },
  { id: 'ACT 2', title: 'ACT 2', description: 'Explore subject-based preparation.', tags: ['Math 1', 'Math 2', 'Biology', 'Chemistry'] },
  { id: 'AP', title: 'AP', description: 'Organize preparation by AP subject.', tags: ['Course practice', 'Review'] },
];

const questions = [
  { id: 1, exam: 'SAT', section: 'Math', topic: 'Algebra', level: 'Easy', prompt: 'If 3x + 5 = 20, what is the value of x?', choices: ['3', '5', '7', '15'], answer: 1, explanation: 'Subtract 5 from both sides: 3x = 15. Divide by 3, so x = 5.' },
  { id: 2, exam: 'SAT', section: 'Reading & Writing', topic: 'Words in Context', level: 'Medium', prompt: 'In a passage, “the proposal was tentative” most nearly means that it was…', choices: ['certain', 'provisional', 'unpopular', 'detailed'], answer: 1, explanation: 'Tentative means not final or fixed; provisional is the closest match.' },
  { id: 3, exam: 'ACT', section: 'Math', topic: 'Algebra', level: 'Easy', prompt: 'What is the slope of the line y = 4x − 2?', choices: ['−2', '2', '4', '−4'], answer: 2, explanation: 'In slope-intercept form y = mx + b, the slope is the coefficient m.' },
  { id: 4, exam: 'ACT', section: 'Science', topic: 'Data Interpretation', level: 'Medium', prompt: 'Which representation is generally most useful for comparing values across categories?', choices: ['Bar graph', 'Flowchart', 'Map key', 'Timeline'], answer: 0, explanation: 'A bar graph makes comparisons among distinct categories easy to see.' },
];

const vocabulary = [
  { word: 'Abate', type: 'verb', meaning: 'To become less intense or widespread.', example: 'The storm began to abate before sunrise.', fallbackIpa: '/əˈbeɪt/' },
  { word: 'Candid', type: 'adjective', meaning: 'Truthful and straightforward; frank.', example: 'Her candid feedback helped the team improve.', fallbackIpa: '/ˈkændɪd/' },
  { word: 'Diligent', type: 'adjective', meaning: 'Showing careful and persistent effort.', example: 'A diligent review revealed the small error.', fallbackIpa: '/ˈdɪlɪdʒənt/' },
];

const lessons = [
  { category: 'Grammar', title: 'Sentence boundaries', description: 'Find the sentence’s skeleton, then connect its parts with the right punctuation.', time: '16 min' },
  { category: 'Grammar', title: 'Subject–verb agreement', description: 'Find the noun that controls the verb, even when other nouns are closer.', time: '14 min' },
  { category: 'Reading', title: 'Words in context', description: 'Use context clues to predict meaning, then test every answer choice.', time: '14 min' },
  { category: 'Reading', title: 'Main idea & inference', description: 'Separate what a passage says from what its evidence allows you to conclude.', time: '18 min' },
  { category: 'Math', title: 'Systems of linear equations', description: 'Solve systems and identify how many solutions they have.', time: '14 min' },
  { category: 'Math', title: 'Quadratic functions', description: 'Read a function’s form to identify the feature a question asks for.', time: '16 min' },
];

function App() {
  const [page, setPage] = useState('Home');
  const [exam, setExam] = useState('SAT');
  const [section, setSection] = useState('All sections');
  const [level, setLevel] = useState('All levels');
  const [query, setQuery] = useState('');
  const [wordQuery, setWordQuery] = useState('');
  const [lessonFilter, setLessonFilter] = useState('All');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState({});
  const [revealed, setRevealed] = useState({});
  const [bookmarks, setBookmarks] = useState([]);
  const [savedWords, setSavedWords] = useState([]);
  const [activeWord, setActiveWord] = useState('Abate');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [pronunciation, setPronunciation] = useState({ loading: false, ipa: '', audioUrl: '', accent: '', error: '' });
  const [audioState, setAudioState] = useState('idle');
  const audioRef = useRef(null);

  const filteredQuestions = useMemo(() => questions.filter((q) =>
    (exam === 'All' || q.exam === exam) &&
    (section === 'All sections' || q.section === section) &&
    (level === 'All levels' || q.level === level) &&
    (q.prompt + ' ' + q.topic).toLowerCase().includes(query.toLowerCase())
  ), [exam, section, level, query]);

  const current = filteredQuestions[Math.min(questionIndex, Math.max(0, filteredQuestions.length - 1))];
  const answered = Object.keys(selected).length;
  const correct = Object.entries(selected).filter(([id, choice]) => questions.find((q) => q.id === Number(id))?.answer === choice).length;
  const activeVocabulary = vocabulary.find((item) => item.word === activeWord) || vocabulary[0];
  const visibleWords = vocabulary.filter((item) => (item.word + ' ' + item.meaning).toLowerCase().includes(wordQuery.toLowerCase()));

  useEffect(() => {
    let cancelled = false;
    const word = activeVocabulary.word;
    setPronunciation({ loading: true, ipa: activeVocabulary.fallbackIpa, audioUrl: '', accent: '', error: '' });
    setAudioState('idle');

    fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word.toLowerCase()))
      .then((response) => {
        if (!response.ok) throw new Error('Pronunciation data is unavailable.');
        return response.json();
      })
      .then((entries) => {
        if (cancelled) return;
        const entry = Array.isArray(entries) ? entries.find((item) => item.word?.toLowerCase() === word.toLowerCase()) || entries[0] : null;
        const phonetics = (entry?.phonetics || []).filter((item) => item && (item.audio || item.text));
        const recordings = phonetics.filter((item) => typeof item.audio === 'string' && item.audio.trim());
        const preferred = recordings.find((item) => /(^|[_-])us([_.-]|$)/i.test(item.audio)) || recordings[0];
        const audioUrl = preferred?.audio ? (preferred.audio.startsWith('//') ? 'https:' + preferred.audio : preferred.audio) : '';
        const accent = preferred?.audio && /(^|[_-])us([_.-]|$)/i.test(preferred.audio) ? 'US recording' :
          preferred?.audio && /(^|[_-])gb([_.-]|$)/i.test(preferred.audio) ? 'UK recording' : (preferred ? 'Dictionary recording' : '');
        const ipa = entry?.phonetic || phonetics.find((item) => item.text)?.text || activeVocabulary.fallbackIpa;
        setPronunciation({ loading: false, ipa, audioUrl, accent, error: audioUrl ? '' : 'No audio recording is available for this word yet.' });
      })
      .catch(() => {
        if (!cancelled) setPronunciation({ loading: false, ipa: activeVocabulary.fallbackIpa, audioUrl: '', accent: '', error: 'Could not load a verified recording. The phonetic spelling is shown instead.' });
      });

    return () => { cancelled = true; };
  }, [activeVocabulary.word, activeVocabulary.fallbackIpa]);

  useEffect(() => () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, []);

  const go = (nextPage) => {
    setPage(nextPage);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const playPronunciation = async () => {
    if (!pronunciation.audioUrl) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(pronunciation.audioUrl);
    audioRef.current = audio;
    setAudioState('loading');
    audio.onplaying = () => setAudioState('playing');
    audio.onended = () => setAudioState('idle');
    audio.onerror = () => { setAudioState('error'); setPronunciation((currentState) => ({ ...currentState, error: 'The recording could not be played. Try again later.' })); };
    try {
      await audio.play();
    } catch {
      setAudioState('error');
      setPronunciation((currentState) => ({ ...currentState, error: 'Your browser could not play this recording.' }));
    }
  };

  const nav = [
    ['Home', 'Home'],
    ['Practice', 'Practice'],
    ['Lessons', 'Lessons'],
    ['Vocabulary', 'Vocabulary'],
    ['My progress', 'My progress'],
  ];

  return (
    <div className="site-shell">
      <header className="site-header">
        <button className="brand" onClick={() => go('Home')} aria-label="Mr Mustafa Academy home">
          <span className="brand-symbol">M</span>
          <span className="brand-name">MR MUSTAFA <b>ACADEMY</b></span>
        </button>
        <button className="mobile-menu-button" onClick={() => setMobileMenu((open) => !open)} aria-label="Toggle navigation">
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={'main-nav ' + (mobileMenu ? 'is-open' : '')}>
          {nav.map(([label, target]) => <button key={label} className={page === target ? 'nav-item active' : 'nav-item'} onClick={() => go(target)}>{label}</button>)}
        </nav>
        <div className="header-actions">
          <button className="header-link" onClick={() => go('My progress')}>My dashboard</button>
          <button className="header-cta" onClick={() => go('Practice')}>Start practicing <ArrowRight size={15} /></button>
        </div>
      </header>

      <main className="main-content">
        {page === 'Home' && <>
          <section className="home-hero">
            <div className="hero-copy">
              <span className="eyebrow"><span className="eyebrow-mark" /> YOUR STUDY SPACE</span>
              <h1>Your exam preparation.<br /><em>Built for real progress.</em></h1>
              <p>Practice with purpose, understand every answer, and build the skills that move you forward.</p>
              <div className="hero-actions">
                <button className="button-primary" onClick={() => go('Practice')}>Start practicing <ArrowRight size={16} /></button>
                <button className="button-secondary" onClick={() => go('Lessons')}>Explore lessons</button>
              </div>
              <div className="hero-proof"><span><Check size={14} /> SAT, ACT, ACT 2 & AP</span><span><Check size={14} /> Learn at your own pace</span></div>
            </div>
            <div className="hero-visual">
              <div className="preview-window">
                <div className="preview-bar"><span /><span /><span /><b>QUICK PRACTICE</b></div>
                <div className="preview-content">
                  <div className="preview-meta"><span>SAT · MATH</span><span>QUESTION 01</span></div>
                  <h3>If 3x + 5 = 20, what is the value of x?</h3>
                  <div className="preview-option"><i>A</i> 3</div>
                  <div className="preview-option preview-correct"><i>B</i> 5 <Check size={15} /></div>
                  <div className="preview-option"><i>C</i> 7</div>
                  <div className="preview-option"><i>D</i> 15</div>
                  <div className="preview-feedback"><Check size={14} /> Review the reasoning behind every answer.</div>
                </div>
              </div>
              <div className="visual-note"><span className="visual-note-icon"><Sparkles size={17} /></span><span><b>One step at a time</b><small>Focused practice that adds up.</small></span></div>
            </div>
          </section>

          <section className="exam-section">
            <div className="section-heading">
              <div><span className="eyebrow">CHOOSE YOUR EXAM</span><h2>Where would you like to start?</h2></div>
              <button className="plain-link" onClick={() => go('Practice')}>View practice <ArrowRight size={15} /></button>
            </div>
            <div className="exam-grid">
              {exams.map((item) => <button className="exam-card" key={item.id} onClick={() => { setExam(item.id); go('Practice'); }}>
                <span className="exam-card-mark">{item.id === 'SAT' ? 'S' : item.id === 'ACT' ? 'A' : item.id === 'ACT 2' ? 'II' : 'AP'}</span>
                <span className="exam-card-arrow"><ArrowRight size={16} /></span>
                <h3>{item.title}</h3><p>{item.description}</p>
                <div className="exam-tags">{item.tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>
              </button>)}
            </div>
          </section>

          <section className="method-section">
            <div className="section-heading"><div><span className="eyebrow">A SIMPLE WAY TO IMPROVE</span><h2>Understand why. Know what to do.</h2></div></div>
            <div className="method-grid">
              <article className="method-card"><span className="method-number">01</span><BookOpen size={21} /><h3>Learn the pattern</h3><p>Build a clear method for approaching each type of question.</p></article>
              <article className="method-card"><span className="method-number">02</span><Target size={21} /><h3>Practice with purpose</h3><p>Use focused questions to put the skill into practice.</p></article>
              <article className="method-card"><span className="method-number">03</span><Trophy size={21} /><h3>Review what matters</h3><p>Understand your mistakes and keep track of your progress.</p></article>
            </div>
          </section>

          <section className="word-workshop">
            <div className="workshop-copy">
              <span className="eyebrow">WORD WORKSHOP</span><h2>Make vocabulary<br /><em>make sense.</em></h2>
              <p>Learn academic words in context, hear a dictionary recording when one is available, and return to words as you review.</p>
              <button className="button-primary" onClick={() => go('Vocabulary')}>Explore vocabulary <ArrowRight size={16} /></button>
            </div>
            <div className="workshop-sample">
              <span className="workshop-label">WORD SPOTLIGHT</span>
              <div className="spotlight-word">corroborate</div>
              <span className="part-of-speech">verb</span>
              <p>To confirm something with additional evidence.</p>
              <div className="spotlight-footer"><span>Evidence & argument</span><span><Volume2 size={15} /> Audio-supported words</span></div>
            </div>
          </section>
        </>}

        {page === 'Practice' && <>
          <section className="page-intro">
            <span className="eyebrow">PRACTICE LIBRARY</span>
            <h1>Practice with <em>purpose.</em></h1>
            <p>Choose an exam, focus on a skill, and learn from every answer.</p>
          </section>
          <div className="practice-toolbar">
            <div className="exam-tabs">{['SAT', 'ACT', 'ACT 2', 'AP', 'All'].map((item) => <button key={item} className={exam === item || (item === 'All' && exam === 'All') ? 'selected' : ''} onClick={() => { setExam(item); setQuestionIndex(0); }}>{item}</button>)}</div>
            <div className="filter-controls">
              <label className="search-control"><Search size={16} /><input placeholder="Find a question or skill..." value={query} onChange={(event) => { setQuery(event.target.value); setQuestionIndex(0); }} /></label>
              <select value={section} onChange={(event) => { setSection(event.target.value); setQuestionIndex(0); }}><option>All sections</option>{['Math', 'Reading & Writing', 'English', 'Reading', 'Science'].map((item) => <option key={item}>{item}</option>)}</select>
              <select value={level} onChange={(event) => { setLevel(event.target.value); setQuestionIndex(0); }}><option>All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
            </div>
          </div>
          <div className="practice-layout">
            <section className="question-card">
              <div className="question-card-head"><div><span className="eyebrow">{current ? current.exam + ' · ' + current.section : 'QUESTION BANK'}</span><h2>{current ? current.topic : 'No questions found'}</h2></div>{current && <button className={bookmarks.includes(current.id) ? 'bookmark-button saved' : 'bookmark-button'} onClick={() => setBookmarks((items) => items.includes(current.id) ? items.filter((id) => id !== current.id) : [...items, current.id])} aria-label="Save question"><Bookmark size={18} /></button>}</div>
              {current ? <>
                <div className="question-meta"><span className="level-chip">{current.level}</span><span>Question {questionIndex + 1} of {filteredQuestions.length}</span></div>
                <p className="question-prompt">{current.prompt}</p>
                <div className="answer-list">{current.choices.map((choice, index) => <button key={choice} className={'answer-option ' + (selected[current.id] === index ? 'chosen ' : '') + (revealed[current.id] && index === current.answer ? 'correct ' : '') + (revealed[current.id] && selected[current.id] === index && index !== current.answer ? 'incorrect' : '')} onClick={() => !revealed[current.id] && setSelected((items) => ({ ...items, [current.id]: index }))}><span>{String.fromCharCode(65 + index)}</span>{choice}{revealed[current.id] && index === current.answer && <Check size={17} />}</button>)}</div>
                {revealed[current.id] && <div className="answer-explanation"><b>{selected[current.id] === current.answer ? 'Correct — well done!' : 'Let’s review the reasoning.'}</b><p>{current.explanation}</p></div>}
                <div className="question-actions"><button className="button-secondary" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => index - 1)}>Previous</button>{!revealed[current.id] ? <button className="button-primary" disabled={selected[current.id] === undefined} onClick={() => setRevealed((items) => ({ ...items, [current.id]: true }))}>Check answer <Check size={16} /></button> : <button className="button-primary" onClick={() => setQuestionIndex((index) => Math.min(index + 1, filteredQuestions.length - 1))}>Next question <ArrowRight size={16} /></button>}</div>
              </> : <p className="empty-state">No sample questions match these filters. Try another section or search term.</p>}
            </section>
            <aside className="practice-side">
              <div className="side-card"><span className="eyebrow">THIS SESSION</span><h3>Your progress</h3><div className="session-score"><b>{answered}</b><span>answered</span></div><div className="side-stat"><span>Correct answers</span><b>{correct}</b></div><div className="side-stat"><span>Saved questions</span><b>{bookmarks.length}</b></div></div>
              <div className="side-card light-card"><Sparkles size={19} /><b>Make every answer count.</b><p>Pause to understand why an answer works before moving on.</p></div>
            </aside>
          </div>
        </>}

        {page === 'Lessons' && <>
          <section className="page-intro"><span className="eyebrow">LESSON LIBRARY</span><h1>Understand it.<br /><em>Then solve it.</em></h1><p>Clear explanations, practical examples, and independent practice for the skills that matter.</p></section>
          <div className="lesson-filter">{['All', 'Grammar', 'Reading', 'Math'].map((item) => <button key={item} className={lessonFilter === item ? 'selected' : ''} onClick={() => setLessonFilter(item)}>{item}</button>)}</div>
          <div className="lesson-grid">{lessons.filter((item) => lessonFilter === 'All' || item.category === lessonFilter).map((lesson) => <article className="lesson-card" key={lesson.title}><div className="lesson-card-top"><span>{lesson.category}</span><span><Clock3 size={13} /> {lesson.time}</span></div><h3>{lesson.title}</h3><p>{lesson.description}</p><button onClick={() => { setPage('Practice'); setQuery(lesson.title.split(' ')[0]); }}>Practice this skill <ArrowRight size={15} /></button></article>)}</div>
        </>}

        {page === 'Vocabulary' && <>
          <section className="page-intro vocabulary-intro"><span className="eyebrow">WORD WORKSHOP</span><h1>Build your academic <em>vocabulary.</em></h1><p>Explore meanings, see words in context, and listen to dictionary recordings when available.</p></section>
          <section className="vocab-stats"><div><b>{vocabulary.length}</b><span>sample words loaded</span></div><div><b>{savedWords.length}</b><span>saved for review</span></div><div><b>—</b><span>review due</span></div></section>
          <div className="vocab-toolbar"><label className="search-control"><Search size={16} /><input placeholder="Find a word or meaning..." value={wordQuery} onChange={(event) => setWordQuery(event.target.value)} /></label><span>Sample vocabulary collection</span></div>
          <div className="vocab-layout">
            <section className="word-list-card"><div className="word-list-heading"><b>Word collection</b><span>{visibleWords.length} shown</span></div>{visibleWords.map((item) => <button className={activeWord === item.word ? 'word-row active' : 'word-row'} key={item.word} onClick={() => setActiveWord(item.word)}><span><b>{item.word}</b><small>{item.type}</small></span><ArrowRight size={16} /></button>)}{visibleWords.length === 0 && <p className="empty-words">No matching words in this sample collection.</p>}</section>
            <section className="word-detail-card">
              <div className="word-detail-head"><span className="eyebrow">WORD PROFILE</span><button className={savedWords.includes(activeVocabulary.word) ? 'bookmark-button saved' : 'bookmark-button'} aria-label="Save word" onClick={() => setSavedWords((items) => items.includes(activeVocabulary.word) ? items.filter((word) => word !== activeVocabulary.word) : [...items, activeVocabulary.word])}><Bookmark size={18} /></button></div>
              <h2>{activeVocabulary.word}</h2>
              <div className="pronunciation-row"><span className="ipa">{pronunciation.loading ? 'Loading phonetics…' : pronunciation.ipa || activeVocabulary.fallbackIpa}</span><button className="listen-button" onClick={playPronunciation} disabled={!pronunciation.audioUrl || pronunciation.loading}><Volume2 size={16} /> {audioState === 'playing' ? 'Playing' : audioState === 'loading' ? 'Loading' : 'Listen'}</button></div>
              <div className="audio-caption">{pronunciation.loading ? 'Looking for a dictionary recording…' : pronunciation.accent || 'Phonetic guide'}{!pronunciation.audioUrl && !pronunciation.loading ? ' · audio unavailable' : ''}</div>
              <span className="part-of-speech">{activeVocabulary.type}</span>
              <h4>Meaning</h4><p>{activeVocabulary.meaning}</p>
              <h4>In context</h4><blockquote>{activeVocabulary.example}</blockquote>
              {pronunciation.error && <p className="audio-notice">{pronunciation.error}</p>}
              <div className="pronunciation-note"><Headphones size={16} /><span>Uses recorded dictionary audio. The site does not substitute the device’s default text-to-speech voice.</span></div>
            </section>
          </div>
        </>}

        {page === 'My progress' && <>
          <section className="page-intro"><span className="eyebrow">YOUR DASHBOARD</span><h1>Progress you can <em>build on.</em></h1><p>A quick view of your work in this browser session.</p></section>
          <div className="progress-cards"><div><Target size={19} /><b>{answered}</b><strong>Questions answered</strong><span>This session</span></div><div><Trophy size={19} /><b>{correct}</b><strong>Correct answers</strong><span>This session</span></div><div><Bookmark size={19} /><b>{bookmarks.length + savedWords.length}</b><strong>Saved for review</strong><span>Questions and words</span></div></div>
          <section className="progress-message"><GraduationCap size={24} /><div><h3>Keep your momentum.</h3><p>Your current activity is stored in this browser session. Account-based history and cross-device progress can be connected in a later project stage.</p><button className="plain-link" onClick={() => go('Practice')}>Continue practicing <ArrowRight size={15} /></button></div></section>
        </>}
      </main>

      <footer className="site-footer"><button className="footer-brand" onClick={() => go('Home')}>MR MUSTAFA ACADEMY</button><span>Independent exam preparation platform.</span><span>Learn with focus. Improve with purpose.</span></footer>
    </div>
  );
}

export default App;
