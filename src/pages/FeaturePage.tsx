import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Check, FileImage, FileText, LockKeyhole, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api, type SecurityReview } from "../api/client";
import { PageMotion } from "../components/PageMotion";
import { useTasks } from "../hooks/useTasks";
import { features } from "../data/navigation";

const sampleConversations = [
  { title: "Making a little more room in my day", type: "Assistant", date: "Yesterday", icon: Sparkles, path: "/assistant" },
  { title: "A simple guide to compound interest", type: "Learning", date: "Tuesday", icon: FileText, path: "/learning" },
  { title: "Finding the right words for a note", type: "Translation", date: "Monday", icon: Sparkles, path: "/translation" },
  { title: "Notes from the week", type: "Document", date: "Nov 29", icon: FileText, path: "/documents" },
];

function HistoryPage() {
  const [query, setQuery] = useState("");
  const filtered = sampleConversations.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="standard-page">
      <div className="page-heading-block">
        <span className="eyebrow">A TRAIL OF THOUGHTS</span>
        <h1>Conversation history</h1>
        <p>Find your way back to a thought you’ve explored.</p>
      </div>
      <label className="history-search">
        <Search size={17} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your history" aria-label="Search conversation history" />
      </label>
      <div className="history-list">
        {filtered.length ? filtered.map(({ title, type, date, icon: Icon, path }) => (
          <Link className="history-item" key={title} to={path}>
            <span className="history-icon"><Icon size={17} /></span>
            <span className="history-copy"><strong>{title}</strong><small>{type}</small></span>
            <span className="history-date">{date}</span>
            <ArrowRight size={16} className="history-arrow" />
          </Link>
        )) : (
          <div className="empty-card"><Search size={19} /><strong>No matching conversations</strong><span>Try a different search term.</span></div>
        )}
      </div>
      <p className="preview-disclaimer">These are sample entries for the frontend preview, not saved account history.</p>
    </div>
  );
}

function PlannerPage() {
  const [newTask, setNewTask] = useState("");
  const { tasks, loading, error, addTask, updateTask } = useTasks();
  const checked = tasks.filter((task) => task.completed).length;
  async function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = newTask.trim();
    if (!value) return;
    if (await addTask(value)) setNewTask("");
  }
  return (
    <div className="standard-page">
      <div className="page-heading-block">
        <span className="eyebrow">ONE THING AT A TIME</span>
        <h1>Tasks & planner</h1>
        <p>A gentle plan for today. Add or check off ideas as you go.</p>
      </div>
      <section className="planner-panel">
        <div className="planner-date"><span>THURSDAY</span><strong>04</strong><small>DECEMBER 2026</small></div>
        <div className="planner-content">
          <div className="planner-heading"><div><span className="card-kicker">TODAY’S INTENTIONS</span><h2>Give your day a little shape.</h2></div><span className="plan-count">{checked} / {tasks.length} done</span></div>
          {error && <p className="tool-error compact-error" role="alert">{error}</p>}
          <div className="planner-task-list">
            {loading && <p className="task-state">Loading your saved tasks…</p>}
            {!loading && !error && tasks.length === 0 && <p className="task-state">No intentions yet. Add one small step below.</p>}
            {tasks.map((task) => (
              <label className={`planner-task${task.completed ? " complete" : ""}`} key={task.id}>
                <input type="checkbox" checked={task.completed} onChange={() => void updateTask(task.id, { completed: !task.completed })} />
                <span className="custom-check"><Check size={12} /></span>
                <span>{task.title}</span>
              </label>
            ))}
          </div>
          <form className="add-task-form" onSubmit={(event) => void handleAddTask(event)}>
            <input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a small intention..." aria-label="New task" />
            <button type="submit" disabled={!newTask.trim() || loading} aria-label="Add task"><ArrowRight size={17} /></button>
          </form>
        </div>
      </section>
      <p className="preview-disclaimer">Tasks are saved in the local backend database for this device. No account or cloud sync is connected.</p>
    </div>
  );
}

function ProfilePage() {
  const [notice, setNotice] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Profile editing is not connected in this preview. No changes were saved.");
  }
  return (
    <div className="standard-page">
      <div className="page-heading-block">
        <span className="eyebrow">YOUR PERSONAL SPACE</span>
        <h1>Profile</h1>
        <p>A little about the person behind the plans.</p>
      </div>
      <section className="profile-card">
        <div className="profile-avatar">A</div>
        <div><h2>Alex Morgan</h2><p>Personal space · Preview account</p></div>
      </section>
      <form className="profile-form" onSubmit={save}>
        <label className="field-label">Name<input defaultValue="Alex Morgan" /></label>
        <label className="field-label">Email address<input type="email" defaultValue="alex@example.com" /></label>
        <div className="profile-actions"><p>Changes are not stored in this preview.</p><button className="button button-dark" type="submit">Save changes</button></div>
      </form>
      {notice && <p className="inline-notice" role="status">{notice}</p>}
    </div>
  );
}

function PrivacyPage() {
  return (
    <div className="standard-page">
      <div className="page-heading-block">
        <span className="eyebrow">YOUR TRUST MATTERS</span>
        <h1>Privacy & security</h1>
        <p>Clear about what this preview does—and what it doesn’t.</p>
      </div>
      <div className="privacy-banner"><span><LockKeyhole size={21} /></span><div><strong>Local backend, no account</strong><p>Task data is saved in a local SQLite database. AI services are used only if the owner configures a provider; there are no connected user accounts.</p></div></div>
      <div className="privacy-list">
        <article><span className="privacy-icon"><ShieldCheck size={18} /></span><div><h2>Your messages</h2><p>Messages are sent to the configured Daywise backend. AI chat is unavailable until an owner configures a provider and may then be processed by that provider.</p></div><span className="privacy-status">BACKEND</span></article>
        <article><span className="privacy-icon"><FileImage size={18} /></span><div><h2>Documents</h2><p>Supported documents are uploaded to the local backend for text extraction and AI summarization. Files are not retained after the request.</p></div><span className="privacy-status">ON REQUEST</span></article>
        <article><span className="privacy-icon"><ShieldCheck size={18} /></span><div><h2>Safety checks</h2><p>Message checks use a small set of local warning-sign rules and cannot prove that a sender or message is safe.</p></div><span className="privacy-status">RULE-BASED</span></article>
        <article><span className="privacy-icon"><FileText size={18} /></span><div><h2>Tasks</h2><p>Planner tasks are stored in the backend's local SQLite database on this computer.</p></div><span className="privacy-status">ON DEVICE</span></article>
        <article><span className="privacy-icon"><LockKeyhole size={18} /></span><div><h2>Theme preference</h2><p>Your appearance choice is stored in this browser’s local storage.</p></div><span className="privacy-status">ON DEVICE</span></article>
      </div>
      <p className="preview-disclaimer">This informational page describes this UI preview and is not legal advice or a substitute for a production privacy policy.</p>
    </div>
  );
}

function ToolPage({ slug }: { slug: string }) {
  const feature = features[slug];
  const Icon = feature.icon;
  const isFile = slug === "documents" || slug === "vision";
  const isVoice = slug === "voice";
  const unavailable = isVoice || slug === "vision";
  const [value, setValue] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState("");
  const [securityReview, setSecurityReview] = useState<SecurityReview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("English");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    setResult("");
    setSecurityReview(null);
    if (unavailable) {
      setNotice("This feature is not connected yet.");
      return;
    }
    if (slug === "documents" && !selectedFile) {
      setError("Choose a document before requesting a summary.");
      return;
    }
    if (slug !== "documents" && !value.trim()) {
      setError("Enter some text before continuing.");
      return;
    }

    setBusy(true);
    try {
      if (slug === "documents" && selectedFile) {
        const response = await api.analyzeDocument(selectedFile);
        setResult(
          `${response.summary}${response.truncated ? "\n\nNote: only the first 40,000 extracted characters were summarized." : ""}`,
        );
      } else if (slug === "security") {
        setSecurityReview(await api.reviewSecurity(value.trim()));
      } else if (slug === "translation") {
        const response = await api.translate(value.trim(), targetLanguage);
        setResult(response.translated_text);
      } else if (slug === "learning") {
        const response = await api.chat([{ role: "user", content: value.trim() }]);
        setResult(response.reply);
      } else {
        setNotice("This feature is not connected yet.");
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The request could not be completed.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="standard-page tool-page">
      <div className="page-heading-block">
        <span className="eyebrow">{feature.eyebrow}</span>
        <h1>{feature.title}</h1>
        <p>{feature.description}</p>
      </div>
      <section className="tool-workspace">
        <div className="tool-form-area">
          <span className="tool-large-icon"><Icon size={22} /></span>
          <h2>{feature.inputLabel}</h2>
          <form onSubmit={handleSubmit}>
            {isFile ? (
              <label className="file-dropzone">
                <input
                  type="file"
                  accept={slug === "vision" ? "image/*" : ".txt,.md,.pdf,.docx"}
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                />
                <span className="upload-icon">{slug === "vision" ? <FileImage size={20} /> : <FileText size={20} />}</span>
                <strong>{selectedFile?.name || feature.inputPlaceholder}</strong>
                <small>
                  {slug === "documents"
                    ? "TXT, Markdown, PDF, or DOCX · up to 10 MB · sent to your local backend on submit"
                    : "Choose an image · image analysis is not connected"}
                </small>
              </label>
            ) : (
              <textarea value={value} onChange={(event) => setValue(event.target.value)} placeholder={feature.inputPlaceholder} rows={5} aria-label={feature.inputLabel} disabled={unavailable || busy} />
            )}
            {slug === "translation" && (
              <label className="field-label language-select-label">
                Translate into
                <select value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value)}>
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Kannada</option>
                  <option>Spanish</option>
                  <option>French</option>
                </select>
              </label>
            )}
            <button type="submit" className="button button-dark tool-submit" disabled={unavailable || busy}>
              {busy ? "Working…" : slug === "documents" ? "Summarize document" : feature.actionLabel}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>
          {notice && <p className="inline-notice" role="status">{notice}</p>}
          {error && <p className="tool-error" role="alert">{error}</p>}
          {result && (
            <section className="tool-result-card" aria-live="polite">
              <strong>{slug === "translation" ? "Translation" : slug === "learning" ? "Daywise" : "Document summary"}</strong>
              <p>{result}</p>
            </section>
          )}
          {securityReview && (
            <section className={`tool-result-card risk-${securityReview.risk_level}`} aria-live="polite">
              <strong>
                {securityReview.risk_level === "high"
                  ? "Several warning signs found"
                  : securityReview.risk_level === "review"
                    ? "Worth a closer look"
                    : "No common warning signs found"}
              </strong>
              {securityReview.indicators.length ? (
                <ul>{securityReview.indicators.map((item) => <li key={item}>{item}</li>)}</ul>
              ) : (
                <p>No common warning signs were detected. That does not prove a message is safe.</p>
              )}
              <small>{securityReview.disclaimer}</small>
            </section>
          )}
          <p className="tool-disclaimer"><LockKeyhole size={13} /> {slug === "security" ? "Rule-based review only; it cannot verify a sender or prove safety." : "Content is sent to your local backend. AI-backed features need a provider configured by the backend owner."}</p>
        </div>
        <aside className="tool-examples">
          <span className="card-kicker">A FEW PLACES TO BEGIN</span>
          <h3>Ideas for your next step</h3>
          {feature.examples.map((example, index) => (
            <button className="example-row" key={example} onClick={() => setValue(example)}>
              <span>0{index + 1}</span>{example}<ArrowRight size={14} />
            </button>
          ))}
          <div className="example-note"><ShieldCheck size={15} /><span>Thoughtful by design. You stay in control of what you share.</span></div>
        </aside>
      </section>
    </div>
  );
}

export function FeaturePage() {
  const { feature: slug = "" } = useParams();
  const page = useMemo(() => {
    if (features[slug]) return <ToolPage key={slug} slug={slug} />;
    switch (slug) {
      case "history": return <HistoryPage />;
      case "planner": return <PlannerPage />;
      case "profile": return <ProfilePage />;
      case "privacy": return <PrivacyPage />;
      default:
        return (
          <div className="standard-page not-found-page">
            <span className="tool-large-icon"><ShieldCheck size={22} /></span>
            <h1>That page isn’t here yet.</h1>
            <p>Head back to your Daywise overview to find your way around.</p>
            <Link className="button button-dark" to="/dashboard">Go to overview <ArrowRight size={16} /></Link>
          </div>
        );
    }
  }, [slug]);
  return <PageMotion>{page}</PageMotion>;
}
