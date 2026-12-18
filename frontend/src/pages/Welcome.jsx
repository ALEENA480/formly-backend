import { Link } from "react-router-dom";

export default function Welcome() {
  return (
    <section className="welcome-screen">
      <nav className="welcome-nav">
        <Link className="brand" to="/"><span className="brand-mark">F</span><span>formly</span></Link>
        <div>
          <Link className="btn btn-light" to="/login">Log in</Link>
          <Link className="btn btn-primary" to="/signup">Get started</Link>
        </div>
      </nav>
      <div className="welcome-hero">
        <div className="welcome-copy">
          <span className="eyebrow">A simpler way to collect information</span>
          <h1>Create forms.<br /><em>Collect insights.</em></h1>
          <p>Build clean, responsive forms in minutes. Add questions, share your form and keep every response organized in one workspace, with charts and an AI summary of the answers.</p>
          <div className="welcome-cta">
            <Link className="btn btn-primary btn-large" to="/signup">Create your first form <span>→</span></Link>
            <Link className="btn btn-light btn-large" to="/login">I already have an account</Link>
          </div>
          <div className="welcome-points">
            <span>✓ Seven question types</span><span>✓ Share with one link</span><span>✓ Analytics and AI insights</span>
          </div>
        </div>
        <div className="welcome-art">
          <div className="mock-window">
            <div className="mock-top"><i /><i /><i /><span>New feedback form</span></div>
            <div className="mock-body">
              <span className="mock-tag">FORM PREVIEW</span>
              <h3>Help us improve</h3>
              <p>We'd love to hear what you think.</p>
              <label>Your name</label><div className="mock-input">Enter your answer</div>
              <label>How was your experience?</label>
              <div className="mock-choice">◯ &nbsp; Excellent</div>
              <div className="mock-choice">◯ &nbsp; Good</div>
              <div className="mock-choice">◯ &nbsp; Could be better</div>
              <div className="mock-submit">Submit response</div>
            </div>
          </div>
          <div className="float-note"><b>✦</b><span><strong>Responses organized</strong><small>All in one workspace</small></span></div>
        </div>
      </div>
      <div className="welcome-footer">FORMly <span>Thoughtful forms, made simple.</span></div>
    </section>
  );
}
