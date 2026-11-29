import { AgreementAnalysisResult, AgreementClauseAnalysis } from '../types';
import { analyzeAgreementText } from './nlp';

const VALID_CLAUSE_TYPES: AgreementClauseAnalysis['clauseType'][] = [
  'deposit',
  'lockin',
  'notice',
  'escalation',
  'entry',
  'maintenance',
  'arbitrary',
];

function normalizeClauseType(typeStr: unknown): AgreementClauseAnalysis['clauseType'] {
  if (typeof typeStr === 'string') {
    const lower = typeStr.toLowerCase().trim() as AgreementClauseAnalysis['clauseType'];
    if (VALID_CLAUSE_TYPES.includes(lower)) {
      return lower;
    }
    if (lower.includes('deposit') || lower.includes('money')) return 'deposit';
    if (lower.includes('lock') || lower.includes('term')) return 'lockin';
    if (lower.includes('notice') || lower.includes('vacat') || lower.includes('evict')) return 'notice';
    if (lower.includes('rent') || lower.includes('escalat') || lower.includes('hike')) return 'escalation';
    if (lower.includes('entry') || lower.includes('inspect') || lower.includes('privacy')) return 'entry';
    if (lower.includes('repair') || lower.includes('maint')) return 'maintenance';
  }
  return 'arbitrary';
}

function normalizeRiskCategory(score: number, cat?: unknown): AgreementAnalysisResult['riskCategory'] {
  if (typeof cat === 'string') {
    if (cat === 'Severe Predatory Clauses' || cat.toLowerCase().includes('predatory') || cat.toLowerCase().includes('severe')) {
      return 'Severe Predatory Clauses';
    }
    if (cat === 'Moderate Concern' || cat.toLowerCase().includes('moderate') || cat.toLowerCase().includes('caution')) {
      return 'Moderate Concern';
    }
    if (cat === 'Low Risk' || cat.toLowerCase().includes('low') || cat.toLowerCase().includes('safe')) {
      return 'Low Risk';
    }
  }

  if (score >= 60) return 'Severe Predatory Clauses';
  if (score >= 30) return 'Moderate Concern';
  return 'Low Risk';
}

export async function analyzeAgreementWithAI(contractText: string, useRemoteAI = false): Promise<AgreementAnalysisResult> {
  const trimmed = contractText?.trim() || '';

  if (!trimmed) {
    return {
      overallRiskScore: 0,
      riskCategory: 'Low Risk',
      clauses: [],
      summaryNote: 'No contract text provided. Paste agreement clauses or choose a pre-loaded sample above.',
      depositSafetyRating: 'N/A',
      engineUsed: 'regex',
    };
  }

  if (!useRemoteAI) {
    return { ...analyzeAgreementText(trimmed), engineUsed: 'regex' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 35000);

  try {
    const { data: { session } } = await (await import('./supabase')).supabase.auth.getSession();
    if (!session?.access_token) {
      return { ...analyzeAgreementText(trimmed), engineUsed: 'regex' };
    }

    const response = await fetch('/api/analyze-agreement', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ contractText: trimmed }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Secure analysis endpoint returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const parsed = data.result;
    if (!parsed || typeof parsed !== 'object') throw new Error('Analysis service returned an invalid response.');

    const rawScore = Number(parsed.overallRiskScore);
    const score = isNaN(rawScore) ? 35 : Math.max(0, Math.min(100, Math.round(rawScore)));
    const riskCategory = normalizeRiskCategory(score, parsed.riskCategory);

    const clauses: AgreementClauseAnalysis[] = Array.isArray(parsed.clauses)
      ? parsed.clauses.map((c: any, index: number) => {
          const rawRisk = String(c.riskLevel || '').toLowerCase();
          const riskLevel: 'low' | 'medium' | 'high' =
            rawRisk === 'high' ? 'high' : rawRisk === 'medium' ? 'medium' : 'low';

          return {
            id: String(c.id || `clause-${index + 1}`),
            title: String(c.title || `Clause ${index + 1}`),
            originalClause: String(c.originalClause || ''),
            clauseType: normalizeClauseType(c.clauseType),
            riskLevel,
            plainExplanation: String(c.plainExplanation || 'No plain-language explanation provided.'),
            fairerSuggestion: String(c.fairerSuggestion || 'Negotiate standard mutual terms.'),
            isFlagged: typeof c.isFlagged === 'boolean' ? c.isFlagged : riskLevel !== 'low',
          };
        })
      : [];

    return {
      overallRiskScore: score,
      riskCategory,
      clauses,
      summaryNote: String(parsed.summaryNote || 'Contract analysis complete.'),
      depositSafetyRating: String(parsed.depositSafetyRating || (score > 50 ? 'Caution Advised' : 'Fair Standards')),
      engineUsed: 'ai',
    };
  } catch (error) {
    console.warn('Secure AI analysis unavailable; using local screening rules:', error);
    const fallbackResult = analyzeAgreementText(trimmed);
    return {
      ...fallbackResult,
      engineUsed: 'regex',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
