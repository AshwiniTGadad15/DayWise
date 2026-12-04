import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  Languages,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { PageMotion } from "../components/PageMotion";

const capabilities = [
  {
    icon: FileText,
    title: "Make sense of more",
    copy: "Find the meaning in documents, messages, and the details of everyday life.",
  },
  {
    icon: BookOpen,
    title: "Learn with confidence",
    copy: "Explore new ideas at your pace, with explanations that meet you where you are.",
  },
  {
    icon: ShieldCheck,
    title: "Pause with purpose",
    copy: "Take a thoughtful second look at messages and links that don't feel quite right.",
  },
];

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  return (
    <PageMotion>
      <div className="marketing-page">
        <header className="marketing-nav">
          <Link className="brand-lockup" to="/">
            <span className="brand-mark">d.</span>
            <span className="brand-name">daywise</span>
          </Link>
          <nav aria-label="Main" className="marketing-links">
            <a href="#why-daywise">Why Daywise</a>
            <Link to="/dashboard">Explore the app</Link>
          </nav>
          <div className="marketing-auth">
            <Link className="nav-signin" to="/signin">Sign in</Link>
            <Link className="button button-dark button-small" to="/signup">
              Get started <ArrowRight size={15} />
            </Link>
          </div>
        </header>

        <section className="landing-hero">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={14} /> A calmer kind of assistant</span>
            <h1>A little help.<br />A lot more <em>clarity.</em></h1>
            <p>
              A thoughtful space to make sense of the busy bits, learn something
              new, and find your next step.
            </p>
            <div className="hero-actions">
              <Link className="button button-dark" to="/signup">
                Find your clarity <ArrowRight size={17} />
              </Link>
              <Link className="text-link" to="/dashboard">
                Take a look around <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="hero-footnote">
              <span className="avatar-stack"><i>A</i><i>M</i><i>J</i></span>
              <span>Designed for your everyday, not another busywork list.</span>
            </div>
          </div>
          <motion.div
            className="hero-art"
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55, delay: 0.1 }}
          >
            <div className="hero-sun" />
            <div className="hero-leaf leaf-one" />
            <div className="hero-leaf leaf-two" />
            <div className="hero-leaf leaf-three" />
            <div className="hero-orbit">
              <span className="orbit-dot orbit-dot-one" />
              <span className="orbit-dot orbit-dot-two" />
              <div className="hero-note">
                <div className="hero-note-top"><span className="tiny-spark">✳</span><span>YOUR DAY, IN FOCUS</span></div>
                <p>One thing at a time.<br /><strong>You’re doing just fine.</strong></p>
                <div className="note-rule"><span /></div>
                <div className="note-footer"><span>Today’s intention</span><b>Make room to think</b></div>
              </div>
              <div className="floating-card floating-card-top">
                <span className="float-icon"><BookOpen size={17} /></span>
                <span><b>Learn something</b><small>At your own pace</small></span>
              </div>
              <div className="floating-card floating-card-bottom">
                <span className="float-icon terracotta"><ShieldCheck size={17} /></span>
                <span><b>Pause & check</b><small>A little peace of mind</small></span>
              </div>
              <span className="tiny-star star-one">✳</span>
              <span className="tiny-star star-two">✦</span>
            </div>
          </motion.div>
        </section>

        <section className="landing-proof">
          <span>ONE THOUGHTFUL PLACE FOR</span>
          <div><FileText size={16} /> Documents</div>
          <div><BookOpen size={16} /> Learning</div>
          <div><ShieldCheck size={16} /> Peace of mind</div>
          <div><Languages size={16} /> Everyday words</div>
        </section>

        <section className="landing-features" id="why-daywise">
          <div className="section-intro">
            <span className="eyebrow">A LITTLE MORE EASE</span>
            <h2>Helpful, without<br />making life louder.</h2>
            <p>Daywise brings useful tools into one warm, considered space.</p>
          </div>
          <div className="capability-grid">
            {capabilities.map(({ icon: Icon, title, copy }, index) => (
              <motion.article
                key={title}
                className="capability-card"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: reduceMotion ? 0 : 0.3, delay: index * 0.06 }}
              >
                <span className="capability-icon"><Icon size={20} /></span>
                <h3>{title}</h3>
                <p>{copy}</p>
                <Link to="/dashboard" aria-label={`Explore ${title}`}><ArrowUpRight size={17} /></Link>
              </motion.article>
            ))}
          </div>
        </section>
        <footer className="marketing-footer">
          <Link className="brand-lockup" to="/"><span className="brand-mark">d.</span><span className="brand-name">daywise</span></Link>
          <span>A little help. A lot more clarity.</span>
          <Link to="/privacy">Privacy, thoughtfully considered <ArrowUpRight size={13} /></Link>
        </footer>
      </div>
    </PageMotion>
  );
}
