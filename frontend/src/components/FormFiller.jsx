import { useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Shows a form to a respondent. onSubmit receives { [questionId]: "text" }.
export default function FormFiller({ form, preview = false, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const set = (id, v) => setAnswers((a) => ({ ...a, [id]: v }));
  const toggle = (id, opt) => {
    const cur = answers[id] || [];
    set(id, cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt]);
  };

  const validate = () => {
    const e = {};
    form.questions.forEach((q) => {
      const v = answers[q.id];
      const empty = v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
      if (q.required && empty) e[q.id] = "This question is required.";
      else if (!empty && q.type === "Email" && !EMAIL_RE.test(v)) e[q.id] = "Enter a valid email address.";
      else if (!empty && q.type === "Number" && Number.isNaN(Number(v))) e[q.id] = "Enter a number.";
    });
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setSubmitError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    if (preview) { setSubmitError("Preview only: nothing was saved."); return; }

    const payload = {};
    form.questions.forEach((q) => {
      const v = answers[q.id];
      payload[String(q.id)] = Array.isArray(v) ? v.join(", ") : v ?? "";
    });
    setBusy(true);
    try { await onSubmit(payload); }
    catch (err) { setSubmitError(err.message || "Could not submit. Try again."); }
    finally { setBusy(false); }
  };

  const input = (q) => {
    const v = answers[q.id] ?? "";
    switch (q.type) {
      case "Long Answer":
        return <textarea className="field" value={v} placeholder="Type your answer..." onChange={(e) => set(q.id, e.target.value)} />;
      case "Email":
        return <input className="field" type="email" value={v} placeholder="name@example.com" onChange={(e) => set(q.id, e.target.value)} />;
      case "Number":
        return <input className="field" type="number" value={v} placeholder="Your answer" onChange={(e) => set(q.id, e.target.value)} />;
      case "Dropdown":
        return (
          <select className="field" value={v} onChange={(e) => set(q.id, e.target.value)}>
            <option value="">Choose an option</option>
            {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        );
      case "Radio Buttons":
        return q.options.map((o) => (
          <label className="option" key={o}>
            <input type="radio" name={`q${q.id}`} checked={v === o} onChange={() => set(q.id, o)} /> {o}
          </label>
        ));
      case "Checkboxes":
        return q.options.map((o) => (
          <label className="option" key={o}>
            <input type="checkbox" checked={(answers[q.id] || []).includes(o)} onChange={() => toggle(q.id, o)} /> {o}
          </label>
        ));
      default:
        return <input className="field" type="text" value={v} placeholder="Your answer" onChange={(e) => set(q.id, e.target.value)} />;
    }
  };

  return (
    <form className="public-form" onSubmit={submit} noValidate>
      <div className="editor-cover">
        <div style={{ font: "800 24px Manrope", marginBottom: 10 }}>{form.title}</div>
        <div style={{ color: "var(--muted)", fontSize: 12 }}>{form.description}</div>
      </div>
      {form.questions.map((q, i) => (
        <div className="public-question" key={q.id}>
          <label>{i + 1}. {q.label} {q.required && <span className="required">*</span>}</label>
          {input(q)}
          {errors[q.id] && <p className="field-error">{errors[q.id]}</p>}
        </div>
      ))}
      {submitError && <p className="field-error" role="alert">{submitError}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Submitting..." : preview ? "Test submission →" : "Submit response →"}
      </button>
    </form>
  );
}
