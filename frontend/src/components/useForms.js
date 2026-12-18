import { useCallback, useEffect, useState } from "react";
import { getForms, getSummary } from "../services/api.js";

// Loads all forms plus response counts. summary can be null if counts fail.
export default function useForms() {
  const [state, setState] = useState({ forms: null, summary: null, error: "" });

  const reload = useCallback(async () => {
    try {
      const forms = await getForms();
      let summary = null;
      try { summary = await getSummary(forms); } catch { summary = null; }
      setState({ forms, summary, error: "" });
    } catch (e) {
      setState({ forms: null, summary: null, error: e.message });
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const counts = {};
  (state.summary?.perForm || []).forEach((p) => { counts[p.formId] = p.responses; });
  return { ...state, counts, reload };
}
