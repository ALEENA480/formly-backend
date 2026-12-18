import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ShareModal from "../components/ShareModal.jsx";
import { ErrorBox, Loading, PageHeading, useToast } from "../components/ui.jsx";
import { QUESTION_TYPES, TYPE_ICONS, getForm, hasOptions, saveForm } from "../services/api.js";

let keyCounter = 0;
const newQuestion = (type = "Short Answer") => ({
  key: `k${++keyCounter}`, serverId: null, type, label: "", required: false,
  options: hasOptions(type) ? ["Option 1", "Option 2"] : [],
});

export default function FormBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [title, setTitle] = useState("Untitled form");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState(() => (id ? [] : [newQuestion()]));
  const original = useRef([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [shareForm, setShareForm] = useState(null);

  useEffect(() => {
    if (!id) return;
    getForm(id)
      .then((f) => {
        original.current = f.questions;
        setTitle(f.title);
        setDescription(f.description);
        setQuestions(f.questions.map((q) => ({ key: `k${++keyCounter}`, serverId: q.id, type: q.type, label: q.label, required: q.required, options: q.options })));
      })
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (key, patch) => setQuestions((qs) => qs.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  const remove = (key) => setQuestions((qs) => qs.filter((q) => q.key !== key));
  const setOption = (q, i, v) => update(q.key, { options: q.options.map((o, x) => (x === i ? v : o)) });

  const validate = () => {
    if (!title.trim()) return "Add a form title.";
    if (questions.length === 0) return "Add at least one question.";
    for (const [i, q] of questions.entries()) {
      if (!q.label.trim()) return `Question ${i + 1} needs a label.`;
      if (hasOptions(q.type) && q.options.filter((o) => o.trim()).length < 2)
        return `Question ${i + 1} needs at least two options.`;
    }
    return "";
  };

  const save = async (share) => {
    const msg = validate();
    if (msg) return setError(msg);
    setError("");
    setSaving(true);
    try {
      const clean = questions.map((q) => ({ ...q, label: q.label.trim(), options: q.options.map((o) => o.trim()).filter(Boolean) }));
      const saved = await saveForm({ id, title: title.trim(), description: description.trim(), questions: clean }, original.current);
      toast("Form saved");
      if (share) setShareForm(saved); else navigate("/forms");
    } catch (e) {
      setError("Could not save the form: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (loadError) return <ErrorBox>Could not load the form: {loadError}</ErrorBox>;

  const preview = (q) => {
    if (q.type === "Radio Buttons" || q.type === "Checkboxes")
      return q.options.map((o, i) => <div key={i} style={{ margin: "6px 0" }}>{q.type === "Checkboxes" ? "☐" : "◯"} {o}</div>);
    const text = { "Long Answer": "Respondents will write a longer answer here…", Dropdown: "Respondents will choose from a dropdown list…", Email: "name@example.com", Number: "Respondents will enter a number…" }[q.type] || "Respondents will type their answer here…";
    return text;
  };

  return (
    <>
      <PageHeading eyebrow="FORM BUILDER" title={id ? "Edit your form" : "Build your form"} subtitle="Give your form a title, then add the questions you need.">
        <button className="btn btn-light" onClick={() => navigate("/forms")}>← Back to forms</button>
      </PageHeading>

      <div className="editor-layout">
        <div className="editor-main">
          <div className="editor-cover">
            <input value={title} placeholder="Untitled form" aria-label="Form title" onChange={(e) => setTitle(e.target.value)} />
            <textarea value={description} placeholder="Form description" aria-label="Form description" onChange={(e) => setDescription(e.target.value)} />
          </div>

          {questions.map((q, i) => (
            <div className="question-card" key={q.key}>
              <div className="question-head">
                <span className="question-number">QUESTION {i + 1} · {q.type.toUpperCase()}</span>
                <div className="row-actions">
                  <button className="tiny-btn" onClick={() => remove(q.key)} aria-label={`Delete question ${i + 1}`}>✕ Delete</button>
                </div>
              </div>
              <input className="q-title-input" type="text" value={q.label} placeholder="Enter your question" onChange={(e) => update(q.key, { label: e.target.value })} />
              <div className="question-preview">{preview(q)}</div>
              {hasOptions(q.type) && (
                <div className="options-edit">
                  {q.options.map((o, j) => (
                    <div className="opt-row" key={j}>
                      <input type="text" value={o} onChange={(e) => setOption(q, j, e.target.value)} />
                      <button className="tiny-btn" onClick={() => update(q.key, { options: q.options.filter((_, x) => x !== j) })}>×</button>
                    </div>
                  ))}
                  <button className="text-button" onClick={() => update(q.key, { options: [...q.options, `Option ${q.options.length + 1}`] })}>＋ Add option</button>
                </div>
              )}
              <div className="required-row">
                <label><input type="checkbox" checked={q.required} onChange={(e) => update(q.key, { required: e.target.checked })} /> Required question</label>
              </div>
            </div>
          ))}

          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="editor-actions">
            <button className="btn btn-light" onClick={() => setQuestions([...questions, newQuestion()])}>＋ Add question</button>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn btn-light" disabled={saving} onClick={() => save(false)}>{saving ? "Saving..." : "Save form"}</button>
              <button className="btn btn-primary" disabled={saving} onClick={() => save(true)}>Save & share →</button>
            </div>
          </div>
        </div>

        <aside className="question-side">
          <h3>Add a question</h3>
          <p>Choose an element to add it to your form.</p>
          <div className="element-list">
            {QUESTION_TYPES.map((t) => (
              <button key={t} className="element-btn" onClick={() => setQuestions([...questions, newQuestion(t)])}><span>{TYPE_ICONS[t]}</span>{t}</button>
            ))}
          </div>
          <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "17px 0" }} />
          <small style={{ color: "var(--muted)", fontSize: 10, lineHeight: 1.6 }}>Tip: Keep questions clear and concise. Questions appear in the order you add them.</small>
        </aside>
      </div>
      {shareForm && <ShareModal form={shareForm} onClose={() => navigate("/forms")} />}
    </>
  );
}
