// All backend calls live here. Shapes match the Spring Boot backend (Formly).
const API_BASE = (import.meta.env.VITE_API_BASE || "http://localhost:8081/api").replace(/\/$/, "");

export const QUESTION_TYPES = [
  "Short Answer", "Long Answer", "Email", "Dropdown", "Radio Buttons", "Checkboxes", "Number",
];
export const TYPE_ICONS = {
  "Short Answer": "T", "Long Answer": "≡", Email: "@", Dropdown: "▾",
  "Radio Buttons": "◉", Checkboxes: "☑", Number: "#",
};
export const hasOptions = (t) => ["Dropdown", "Radio Buttons", "Checkboxes"].includes(t);

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(API_BASE + path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
  } catch {
    throw new Error("Cannot reach the server. Check your internet connection or that the backend is running.");
  }
  const raw = await res.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!res.ok) {
    const err = new Error((data && data.message) || (typeof data === "string" && data) || `Server error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function parseOptions(v) {
  if (!v) return [];
  try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; }
  catch { return String(v).split(",").map((x) => x.trim()).filter(Boolean); }
}

const toQuestion = (q) => ({
  id: q.id,
  type: q.questionType || "Short Answer",
  label: q.questionText || "",
  required: !!q.required,
  options: parseOptions(q.options),
});

const toForm = (f, questions = []) => ({
  id: f.id,
  title: f.title || "",
  description: f.description || "",
  token: f.shareableToken,
  createdAt: f.createdAt,
  questions,
});

function groupQuestions(all) {
  const byForm = {};
  (all || []).forEach((q) => {
    const fid = q.form && q.form.id;
    if (fid == null) return;
    (byForm[fid] = byForm[fid] || []).push(toQuestion(q));
  });
  Object.values(byForm).forEach((list) => list.sort((a, b) => a.id - b.id));
  return byForm;
}

// ---------- Forms ----------
export async function getForms() {
  const [forms, questions] = await Promise.all([request("/forms"), request("/questions")]);
  const byForm = groupQuestions(questions);
  return (forms || []).map((f) => toForm(f, byForm[f.id] || [])).sort((a, b) => b.id - a.id);
}

export async function getForm(id) {
  const [f, questions] = await Promise.all([request(`/forms/${id}`), request("/questions")]);
  return toForm(f, groupQuestions(questions)[f.id] || []);
}

export async function getPublicForm(token) {
  const f = await request(`/forms/public/${encodeURIComponent(token)}`);
  const questions = await request("/questions");
  return toForm(f, groupQuestions(questions)[f.id] || []);
}

// questions: [{ serverId|null, type, label, required, options }]
// originalQuestions: questions that existed before editing (to delete removed ones)
export async function saveForm({ id, title, description, questions }, originalQuestions = []) {
  const payload = JSON.stringify({ title, description });
  const saved = id
    ? await request(`/forms/${id}`, { method: "PUT", body: payload })
    : await request("/forms", { method: "POST", body: payload });
  const formId = saved.id;

  const keep = new Set(questions.filter((q) => q.serverId).map((q) => q.serverId));
  for (const old of originalQuestions) {
    if (!keep.has(old.id)) await request(`/questions/${old.id}`, { method: "DELETE" });
  }
  for (const q of questions) {
    const body = JSON.stringify({
      questionText: q.label,
      questionType: q.type,
      required: q.required,
      options: JSON.stringify(hasOptions(q.type) ? q.options : []),
      form: { id: formId },
    });
    if (q.serverId) await request(`/questions/${q.serverId}`, { method: "PUT", body });
    else await request("/questions", { method: "POST", body });
  }
  return toForm(saved);
}

export async function deleteForm(id) {
  try {
    await request(`/forms/${id}`, { method: "DELETE" });
    return;
  } catch (first) {
    // Older backend without cascade delete: remove the questions first, then try again.
    try {
      const all = await request("/questions");
      for (const q of all || []) {
        if (q.form && q.form.id === id) await request(`/questions/${q.id}`, { method: "DELETE" });
      }
      await request(`/forms/${id}`, { method: "DELETE" });
    } catch {
      throw new Error(
        "This form could not be deleted because it already has responses. " +
        "The backend needs the cascade-delete update (see the backend patch)."
      );
    }
  }
}

// ---------- Submissions ----------
// answers: { [questionId]: "text" }  (checkbox answers are joined with ", ")
export const submitResponse = (formId, answers) =>
  request(`/submissions/${formId}`, { method: "POST", body: JSON.stringify(answers) });

export async function getSubmissions(formId) {
  try {
    const rows = await request(`/submissions/${formId}/details`);
    return { rows: rows || [], hasAnswers: true };
  } catch {
    const rows = await request(`/submissions/${formId}`);
    return {
      rows: (rows || []).map((s) => ({ id: s.id, submittedAt: s.submittedAt, answers: {} })),
      hasAnswers: false,
    };
  }
}

// ---------- Analytics + AI ----------
export async function getSummary(forms) {
  try {
    return await request("/analytics/summary");
  } catch {
    const perForm = await Promise.all(
      forms.map(async (f) => ({
        formId: f.id, name: f.title,
        responses: ((await request(`/submissions/${f.id}`)) || []).length,
      }))
    );
    return {
      totalForms: forms.length,
      totalSubmissions: perForm.reduce((s, x) => s + x.responses, 0),
      perForm,
    };
  }
}

export const getDistribution = (formId) => request(`/forms/${formId}/distribution`);
export const getAiSummary = (formId) => request(`/forms/${formId}/ai-summary`, { method: "POST" });
