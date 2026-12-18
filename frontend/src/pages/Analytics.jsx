import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ErrorBox, Loading, PageHeading } from "../components/ui.jsx";
import { getAiSummary, getDistribution, getForms, getSummary } from "../services/api.js";

const COLORS = ["#176b52", "#f2a65a", "#4c9a7c", "#c98b52", "#8fc3ab", "#925d35"];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [formId, setFormId] = useState(null);
  const [dist, setDist] = useState(null);
  const [distError, setDistError] = useState("");
  const [ai, setAi] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    getForms()
      .then((forms) => getSummary(forms))
      .then((s) => { setStats(s); if (s.perForm[0]) setFormId(s.perForm[0].formId); })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!formId) return;
    setAi(""); setDist(null); setDistError("");
    getDistribution(formId).then(setDist).catch(() => setDistError("Charts need the backend patch (endpoint /forms/{id}/distribution)."));
  }, [formId]);

  const generate = async () => {
    setAiBusy(true);
    try { setAi((await getAiSummary(formId)).summary); }
    catch (e) { setAi("Could not generate the summary: " + e.message); }
    finally { setAiBusy(false); }
  };

  if (error) return <ErrorBox>Could not load analytics: {error}</ErrorBox>;
  if (!stats) return <Loading />;

  const avg = stats.totalForms ? (stats.totalSubmissions / stats.totalForms).toFixed(1) : 0;

  return (
    <>
      <PageHeading eyebrow="INSIGHTS" title="Analytics" subtitle="Statistics, charts and an AI summary of your responses." />
      <div className="stats">
        <div className="stat-card"><div className="stat-top">Total forms <span className="stat-icon">▤</span></div><div className="stat-value">{stats.totalForms}</div><div className="stat-note">Forms in your workspace</div></div>
        <div className="stat-card"><div className="stat-top">Total responses <span className="stat-icon">▧</span></div><div className="stat-value">{stats.totalSubmissions}</div><div className="stat-note">Submissions received</div></div>
        <div className="stat-card"><div className="stat-top">Average per form <span className="stat-icon">↗</span></div><div className="stat-value">{avg}</div><div className="stat-note">Responses per form</div></div>
      </div>

      <div className="panel">
        <h3 className="panel-title">Responses per form</h3>
        {stats.perForm.length === 0 ? <p className="muted">No forms yet.</p> : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.perForm}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8eeeb" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip />
                <Bar dataKey="responses" fill="#176b52" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {stats.perForm.length > 0 && (
        <>
          <div className="section-row">
            <h2>Answer distribution</h2>
            <select className="inline-select" value={formId ?? ""} onChange={(e) => setFormId(Number(e.target.value))} aria-label="Select form">
              {stats.perForm.map((f) => <option key={f.formId} value={f.formId}>{f.name}</option>)}
            </select>
          </div>
          {distError ? <div className="notice">{distError}</div>
            : !dist ? <Loading />
            : dist.filter((q) => q.data.length).length === 0 ? <div className="panel empty">No answers to chart yet. Charts appear for dropdown, radio and checkbox questions once people respond.</div>
            : (
              <div className="grid-2">
                {dist.filter((q) => q.data.length).map((q) => (
                  <div className="panel" key={q.questionId}>
                    <h3 className="panel-title">{q.label}</h3>
                    <div className="chart-box small">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={q.data} dataKey="value" nameKey="name" outerRadius={80}>
                            {q.data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip /><Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                ))}
              </div>
            )}

          <div className="panel ai-card">
            <div className="head-row" style={{ marginBottom: 0 }}>
              <h3 className="panel-title" style={{ margin: 0 }}>✦ AI insights</h3>
              <button className="btn btn-primary" onClick={generate} disabled={aiBusy}>{aiBusy ? "Analysing..." : "Generate summary"}</button>
            </div>
            <p className={"ai-text" + (ai ? "" : " muted")}>{ai || "Generate a summary to see common answers, patterns and a short overview for the selected form."}</p>
          </div>
        </>
      )}
    </>
  );
}
