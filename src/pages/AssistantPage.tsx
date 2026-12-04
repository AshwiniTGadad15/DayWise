import { useRef, useState, type FormEvent } from "react";
import {
  ArrowUp,
  Check,
  Clipboard,
  Paperclip,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { api } from "../api/client";
import { PageMotion } from "../components/PageMotion";

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
};

export function AssistantPage() {
  const location = useLocation();
  const promptFromPage = (location.state as { prompt?: string } | null)?.prompt ?? "";
  const [draft, setDraft] = useState(promptFromPage);
  const [messages, setMessages] = useState<Message[]>([]);
  const [waiting, setWaiting] = useState(false);
  const [notice, setNotice] = useState("");
  const [toast, setToast] = useState("");
  const nextId = useRef(0);

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setToast("Copied to clipboard");
    } catch (error) {
      console.error("Could not copy text to clipboard", error);
      setToast("Clipboard access is unavailable in this browser.");
    }
    window.setTimeout(() => setToast(""), 2500);
  }

  async function requestReply(history: Message[]) {
    setWaiting(true);
    const conversation = history
      .filter((message) => !message.isError)
      .map(({ role, text }) => ({ role, content: text }));
    try {
      const response = await api.chat(conversation);
      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", text: response.reply },
      ]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The assistant request failed.";
      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", text: message, isError: true },
      ]);
    } finally {
      setWaiting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || waiting) return;
    const userMessage = { id: nextId.current++, role: "user" as const, text };
    const history = [...messages.filter((message) => !message.isError), userMessage];
    setMessages(history);
    setDraft("");
    setNotice("");
    void requestReply(history);
  }

  function retryLastMessage() {
    const history = messages.filter((message) => !message.isError);
    const lastUserMessage = [...history].reverse().find((message) => message.role === "user");
    if (!lastUserMessage || waiting) return;
    setMessages(history);
    void requestReply(history);
  }

  const empty = messages.length === 0;
  return (
    <PageMotion>
      <div className="assistant-page">
        <div className="assistant-heading">
          <span className="eyebrow">A THOUGHTFUL PLACE TO BEGIN</span>
          <h1>Your assistant</h1>
          <p>Bring a question, a half-formed thought, or just a place to start.</p>
        </div>
        <div className={`conversation-area${empty ? " is-empty" : ""}`}>
          {empty ? (
            <div className="assistant-empty">
              <span className="assistant-orb"><Sparkles size={22} /></span>
              <h2>What would feel helpful right now?</h2>
              <p>Your messages go to the Daywise API. Replies need an OpenAI API key configured by the app owner.</p>
              <div className="assistant-starters">
                {[
                  "Help me sort through a busy day",
                  "Explain a new idea in simple terms",
                  "Help me find the right words",
                ].map((item) => (
                  <button key={item} onClick={() => setDraft(item)}>{item}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list" aria-live="polite">
              {messages.map((message) => (
                <article key={message.id} className={`message-row ${message.role}`}>
                  <span className={`message-avatar${message.role === "assistant" ? " assistant-avatar" : ""}`}>
                    {message.role === "assistant" ? <Sparkles size={15} /> : "A"}
                  </span>
                  <div className="message-body">
                    <span className="message-name">{message.role === "assistant" ? "Daywise" : "You"}</span>
                    <p className={message.isError ? "assistant-error-text" : undefined}>{message.text}</p>
                    {message.role === "assistant" && (
                      <div className="message-tools">
                        <button onClick={() => void copyText(message.text)} aria-label="Copy message"><Clipboard size={14} /> Copy</button>
                        <button onClick={retryLastMessage} aria-label="Regenerate message"><RotateCcw size={14} /> Try again</button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
              {waiting && (
                <div className="message-row assistant" role="status">
                  <span className="message-avatar assistant-avatar"><Sparkles size={15} /></span>
                  <div className="message-body">
                    <span className="message-name">Daywise</span>
                    <p className="typing-indicator"><i /><i /><i /> Waiting for the Daywise API…</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {notice && <p className="assistant-inline-notice" role="status">{notice}</p>}
        <div className="composer-wrap">
          <form className="assistant-composer" onSubmit={handleSubmit}>
            <textarea
              aria-label="Write a message"
              placeholder="Write what’s on your mind..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={2}
              disabled={waiting}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <div className="composer-actions">
              <div className="composer-tools">
                <label className="composer-tool" title="File upload is not connected to chat yet">
                  <Paperclip size={16} />
                  <span>Attach</span>
                  <input
                    type="file"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) setNotice(`${file.name} selected. Chat attachments are not connected yet.`);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
                <button type="button" className="composer-tool" disabled title="Voice input isn't connected yet">
                  <Volume2 size={16} /><span>Voice</span>
                </button>
                <span className="composer-disclaimer">Sent to Daywise API · OpenAI powered</span>
              </div>
              <button className="send-button" type="submit" aria-label="Send message" disabled={!draft.trim() || waiting}>
                {waiting ? <span className="button-spinner" /> : <ArrowUp size={18} />}
              </button>
            </div>
          </form>
          <p className="composer-footnote"><Check size={12} /> Messages are sent to the local Daywise API and, when configured, OpenAI.</p>
        </div>
        {toast && <div className="toast-message" role="status">{toast}</div>}
      </div>
    </PageMotion>
  );
}
