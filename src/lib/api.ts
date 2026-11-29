// All backend communication lives here. UI components never call fetch directly.
export interface ShapItem { feature: string; value: number }
export interface Prediction { probability: number; threshold?: number; risk?: string; recommendation?: string; shap: ShapItem[]; at: string }
const PATH = import.meta.env.VITE_PREDICT_PATH as string | undefined
export class ApiError extends Error {}
export async function predict(features: Record<string, string | number>): Promise<Prediction> {
  if (!PATH) throw new ApiError('Prediction endpoint is not configured. Set BACKEND_URL and VITE_PREDICT_PATH in .env, then restart the dev server.')
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 30000)
  let res: Response
  try { res = await fetch('/api' + PATH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(features), signal: ctl.signal }) }
  catch (e: any) { throw new ApiError(e.name === 'AbortError' ? 'The prediction service did not respond within 30 seconds.' : 'Could not reach the prediction service. Check that the backend is running and BACKEND_URL is correct.') }
  finally { clearTimeout(t) }
  if (!res.ok) throw new ApiError(`The prediction service returned HTTP ${res.status}.`)
  return parse(await res.json())
}
// ADAPT this to your backend's real response. Returns only what the model sent; nothing is computed here.
function parse(j: any): Prediction {
  const pick = (...k: string[]) => { for (const a of k) if (j[a] != null) return j[a] }
  const p = Number(pick('default_probability', 'probability', 'prob', 'pd'))
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new ApiError('The response had no default probability between 0 and 1. Adapt parse() in src/lib/api.ts to your API.')
  let sh = pick('shap_values', 'shap', 'shap_contributions', 'explanations', 'top_features')
  if (sh && !Array.isArray(sh)) sh = Object.entries(sh).map(([feature, value]) => ({ feature, value }))
  const shap = (sh || []).map((s: any) => ({ feature: s.feature ?? s.name, value: Number(s.value ?? s.shap_value ?? s.contribution) })).filter((s: ShapItem) => s.feature && Number.isFinite(s.value))
  return { probability: p, threshold: pick('threshold', 'classification_threshold'), risk: pick('risk_class', 'risk_classification', 'risk_level', 'risk_category', 'prediction_label'), recommendation: pick('recommendation', 'loan_recommendation'), shap, at: new Date().toISOString() }
}
