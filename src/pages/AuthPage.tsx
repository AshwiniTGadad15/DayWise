import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { PageMotion } from "../components/PageMotion";

export function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  const [notice, setNotice] = useState("");
  const isSignup = mode === "signup";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      "Authentication is not connected in this preview. No account was created and no details were sent.",
    );
  }

  return (
    <PageMotion>
      <div className="auth-page">
        <Link className="auth-back" to="/"><ArrowLeft size={16} /> Back to Daywise</Link>
        <div className="auth-aside">
          <Link className="brand-lockup" to="/"><span className="brand-mark">d.</span><span className="brand-name">daywise</span></Link>
          <div className="auth-aside-copy">
            <span className="eyebrow"><Sparkles size={14} /> YOUR EVERYDAY, WITH MORE EASE</span>
            <h1>A little help.<br />A lot more <em>clarity.</em></h1>
            <p>Make room for what matters with a thoughtful space for your day.</p>
          </div>
          <span className="auth-aside-footer">Thoughtfully yours, Daywise.</span>
        </div>
        <main className="auth-main">
          <div className="auth-form-wrap">
            <span className="eyebrow">{isSignup ? "A FRESH START" : "WELCOME BACK"}</span>
            <h2>{isSignup ? "Make yourself at home." : "Good to see you again."}</h2>
            <p className="auth-lede">{isSignup ? "Create your personal Daywise space." : "Sign in to pick up where you left off."}</p>
            <form className="auth-form" onSubmit={handleSubmit}>
              {isSignup && (
                <label className="field-label">
                  Your name
                  <input required autoComplete="name" placeholder="Alex Morgan" />
                </label>
              )}
              <label className="field-label">
                Email address
                <input required type="email" autoComplete="email" placeholder="you@example.com" />
              </label>
              <label className="field-label">
                Password
                <input required type="password" autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} placeholder="At least 8 characters" />
              </label>
              {!isSignup && <Link className="forgot-link" to="/privacy">Forgot password?</Link>}
              <button className="button button-dark auth-submit" type="submit">
                {isSignup ? "Create your space" : "Sign in"} <ArrowRight size={16} />
              </button>
            </form>
            {notice && <p className="inline-notice" role="status">{notice}</p>}
            <p className="auth-switch">
              {isSignup ? "Already have a space?" : "New to Daywise?"}{" "}
              <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
            </p>
            <p className="auth-privacy">By continuing, you agree to our <Link to="/privacy">privacy-first preview terms</Link>.</p>
          </div>
        </main>
      </div>
    </PageMotion>
  );
}
