import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock3,
  FileText,
  MessageCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PageMotion } from "../components/PageMotion";
import { useTasks } from "../hooks/useTasks";

export function DashboardPage() {
  const [prompt, setPrompt] = useState("");
  const navigate = useNavigate();
  const { tasks, loading, error, updateTask } = useTasks();
  const completedTasks = tasks.filter((task) => task.completed).length;
  const completionPercent = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  function startConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate("/assistant", { state: { prompt } });
  }

  function formatDue(value: string | null) {
    if (!value) return "No due date";
    return new Date(value).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <PageMotion>
      <div className="dashboard-page">
        <div className="welcome-row">
          <div>
            <span className="eyebrow">THURSDAY, DECEMBER 4</span>
            <h1>Good morning, Alex <span className="wave">✳</span></h1>
            <p>A little space to think can change the shape of your day.</p>
          </div>
          <Link className="button button-outline" to="/planner"><Plus size={16} /> Plan your day</Link>
        </div>

        <section className="prompt-panel">
          <div className="prompt-panel-heading">
            <span className="prompt-sparkle"><Sparkles size={16} /></span>
            <div>
              <strong>What’s on your mind?</strong>
              <p>Start anywhere. We’ll take it one step at a time.</p>
            </div>
          </div>
          <form className="dashboard-prompt" onSubmit={startConversation}>
            <textarea
              aria-label="Ask Daywise"
              placeholder="Ask a question, share a thought, or find a place to begin..."
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={2}
            />
            <div className="prompt-bottom">
              <span className="demo-caption"><span className="status-dot" /> AI answers require provider setup</span>
              <button className="send-button" type="submit" aria-label="Open assistant">
                <ArrowRight size={18} />
              </button>
            </div>
          </form>
          <div className="suggestion-row">
            <span>TRY</span>
            {[
              "Help me focus on one thing",
              "Explain a tricky idea",
              "Make sense of a document",
            ].map((suggestion) => (
              <button key={suggestion} onClick={() => { setPrompt(suggestion); navigate("/assistant", { state: { prompt: suggestion } }); }}>
                {suggestion}
              </button>
            ))}
          </div>
        </section>

        <div className="dashboard-grid">
          <section className="surface-card recent-card">
            <div className="card-heading">
              <div><span className="card-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Recent conversations</h2></div>
              <Link className="icon-link" to="/history" aria-label="View all conversations"><ArrowUpRight size={17} /></Link>
            </div>
            <Link to="/assistant" className="recent-item">
              <span className="recent-icon"><MessageCircle size={17} /></span>
              <span className="recent-copy"><strong>Making a little more room in my day</strong><small>Yesterday · 4 messages</small></span>
              <ArrowRight size={15} className="recent-arrow" />
            </Link>
            <Link to="/assistant" className="recent-item">
              <span className="recent-icon amber"><BookOpen size={17} /></span>
              <span className="recent-copy"><strong>A simple guide to compound interest</strong><small>Tuesday · 6 messages</small></span>
              <ArrowRight size={15} className="recent-arrow" />
            </Link>
            <Link to="/assistant" className="recent-item">
              <span className="recent-icon terracotta"><Sparkles size={17} /></span>
              <span className="recent-copy"><strong>Finding the right words for a note</strong><small>Monday · 3 messages</small></span>
              <ArrowRight size={15} className="recent-arrow" />
            </Link>
          </section>

          <section className="surface-card productivity-card">
            <div className="card-heading">
              <div><span className="card-kicker">A GENTLE CHECK-IN</span><h2>Your day, at a glance</h2></div>
              <Clock3 size={18} className="muted-icon" />
            </div>
            <div className="productivity-score">
              <span className="score-number">{completedTasks}<span>/{tasks.length}</span></span>
              <span className="score-copy"><strong>Small steps count.</strong><small>{tasks.length ? "Your saved intentions for today." : "Add a task to begin your day."}</small></span>
            </div>
            <div className="progress-track"><span style={{ width: `${completionPercent}%` }} /></div>
            <div className="productivity-footer"><span>Daily intentions</span><span>{completedTasks} of {tasks.length} complete</span></div>
          </section>

          <section className="surface-card tasks-card">
            <div className="card-heading">
              <div><span className="card-kicker">NO RUSH, JUST A PLAN</span><h2>Today’s intentions</h2></div>
              <Link className="icon-link" to="/planner" aria-label="Open planner"><ArrowUpRight size={17} /></Link>
            </div>
            {error && <p className="tool-error compact-error" role="alert">{error}</p>}
            <div className="task-list">
              {loading && <p className="task-state">Loading your saved tasks…</p>}
              {!loading && !error && tasks.length === 0 && (
                <p className="task-state">No tasks yet. Add a small intention in your planner.</p>
              )}
              {tasks.map((task) => (
                <label key={task.id} className={`task-row${task.completed ? " is-done" : ""}`}>
                  <input type="checkbox" checked={task.completed} onChange={() => void updateTask(task.id, { completed: !task.completed })} />
                  <span className="custom-check"><Check size={12} /></span>
                  <span className="task-copy"><strong>{task.title}</strong><small>{formatDue(task.due_at)}</small></span>
                </label>
              ))}
            </div>
            <Link className="subtle-link" to="/planner">See your whole plan <ArrowRight size={14} /></Link>
          </section>

          <section className="surface-card documents-card">
            <div className="card-heading">
              <div><span className="card-kicker">THOUGHTFULLY ORGANIZED</span><h2>Recent documents</h2></div>
              <Link className="icon-link" to="/documents" aria-label="Open documents"><ArrowUpRight size={17} /></Link>
            </div>
            <Link className="document-row" to="/documents">
              <span className="document-icon"><FileText size={17} /></span>
              <span><strong>Project outline</strong><small>PDF · Added yesterday</small></span>
              <span className="document-tag">PDF</span>
            </Link>
            <Link className="document-row" to="/documents">
              <span className="document-icon sage"><FileText size={17} /></span>
              <span><strong>Notes from the week</strong><small>DOC · Added Monday</small></span>
              <span className="document-tag">DOC</span>
            </Link>
            <Link className="subtle-link" to="/documents">Explore documents <ArrowRight size={14} /></Link>
          </section>
        </div>

        <div className="dashboard-bottom-note">
          <span>✳</span> You don’t have to do it all at once.
          <Link to="/learning">Find a moment to learn <ArrowRight size={13} /></Link>
        </div>
      </div>
    </PageMotion>
  );
}
