// promptfoo provider: the same prompts and schemas as the parse-document, parse-toc,
// parse-questions and find-toc Edge Functions (var `task`, default parse-document). find-toc
// searches the live web, so its cases check shape and honesty, not exact chapters.
// GEMINI_API_KEY set -> calls Gemini directly (LLM_MODEL, default gemini-2.5-flash).
// EVAL_MODEL=groq:<model> or openrouter:<model> (+ GROQ_API_KEY / OPENROUTER_API_KEY) -> that
// free-chain model; it goes into EVALUATED_MODELS (`_shared/chain.ts`) only after this passes.
// Otherwise HOOT_EVAL_URL + HOOT_EVAL_TOKEN -> calls the deployed function (counts toward
// that user's daily limit and needs the file uploaded, so text cases only).
import { readFileSync } from 'node:fs'
import { generate } from '../supabase/functions/_shared/llm.ts'
import { parseChain } from '../supabase/functions/_shared/chain.ts'
import { geminiProvider } from '../supabase/functions/_shared/providers/gemini.ts'
import { openAiCompatProvider } from '../supabase/functions/_shared/providers/openaiCompat.ts'
import {
  normalizeQuestions,
  normalizeToc,
  questionsRequest,
  tocRequest,
} from '../supabase/functions/_shared/contentPrompts.ts'
import { normalizeParse, parseRequest } from '../supabase/functions/_shared/prompts.ts'
import { keepToc, tocSearchRequest } from '../supabase/functions/_shared/tocSearch.ts'
import {
  cardsRequest,
  normalizeCards,
  normalizeSummary,
  summaryRequest,
} from '../supabase/functions/_shared/materialPrompts.ts'
import {
  explainRequest,
  gradeRequest,
  normalizeExplain,
  normalizeGrade,
} from '../supabase/functions/_shared/tutorPrompts.ts'
import type {
  ImportKind,
  ParseDocumentRequest,
  ParseQuestionsRequest,
  ParseTocRequest,
} from '../supabase/functions/_shared/schemas.ts'

const SUBJECTS = [
  { id: '11111111-1111-4111-8111-111111111111', name: 'Signali i sistemi' },
  { id: '22222222-2222-4222-8222-222222222222', name: 'Matematika 2' },
  { id: '33333333-3333-4333-8333-333333333333', name: 'Baze podataka' },
]

interface Vars {
  task?:
    | 'parse-document'
    | 'parse-toc'
    | 'parse-questions'
    | 'find-toc'
    | 'material-summary'
    | 'material-cards'
    | 'tutor-explain'
    | 'tutor-grade'
  kind: ImportKind
  fixture: string
  /** find-toc: the book as the user would type it. */
  query?: string
  subject?: string
  topics?: string[]
  /** tutor: the student's question or answer, and the saved reference answer. */
  question?: string
  answer?: string
  reference?: string
}

type Deps = Parameters<typeof generate>[0]

/** The model under evaluation: EVAL_MODEL (a chain entry) or Gemini's LLM_MODEL. */
function evalProvider(geminiKey: string) {
  const [entry] = parseChain(process.env.EVAL_MODEL)
  if (entry && entry.provider !== 'gemini') {
    const apiKey = process.env[entry.provider === 'groq' ? 'GROQ_API_KEY' : 'OPENROUTER_API_KEY']
    if (!apiKey) throw new Error(`EVAL_MODEL ${entry.provider} needs its API key`)
    return openAiCompatProvider({ name: entry.provider, apiKey, model: entry.model })
  }
  return geminiProvider({
    apiKey: geminiKey,
    model: entry?.model ?? process.env.LLM_MODEL ?? 'gemini-2.5-flash',
  })
}

/** parse-toc and parse-questions straight against Gemini (images need the key anyway). */
async function contentCall(
  vars: Vars,
  deps: Deps,
  text: string | null,
  files: { mediaType: 'image/png'; base64: string }[],
) {
  const base = {
    subject: vars.subject ?? 'Signali i sistemi',
    locale: 'bs' as const,
    files: files.map(() => ({ path: 'eval/import/fixture.png', media_type: 'image/png' as const })),
    text,
    topics: vars.topics ?? [],
  }
  if (vars.task === 'parse-toc') {
    const req: ParseTocRequest = {
      ...base,
      source_kind: 'book',
      measure: 'pages',
      title: '',
      units: null,
    }
    const result = await generate(deps, tocRequest(req, files))
    return { output: normalizeToc(req, result.data), result }
  }
  const req: ParseQuestionsRequest = base
  const result = await generate(deps, questionsRequest(req, files))
  return { output: normalizeQuestions(req, result.data), result }
}

/** find-toc against Gemini with Google Search grounding; the output is what the app gets. */
async function findToc(vars: Vars) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return { error: 'find-toc evals need GEMINI_API_KEY' }
  try {
    const result = await generate(
      {
        provider: evalProvider(key),
        privateFree: true,
        countRecentRuns: async () => 0,
        logRun: async () => {},
      },
      tocSearchRequest({ query: vars.query ?? '', locale: 'bs' }),
    )
    return {
      output: { toc: keepToc(result.data, result.sources) },
      tokenUsage: { prompt: result.inputTokens, completion: result.outputTokens },
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  }
}

/** material (summary, cards) on a chapter's text with [p. N] markers, as the function sends it. */
async function material(vars: Vars) {
  const key = process.env.GEMINI_API_KEY ?? (process.env.EVAL_MODEL ? 'chain' : undefined)
  if (!key) return { error: 'material evals need GEMINI_API_KEY' }
  const text = readFileSync(new URL(`./fixtures/${vars.fixture}`, import.meta.url), 'utf8')
  const pages = new Set([...text.matchAll(/\[p\. (\d+)\]/g)].map((m) => Number(m[1])))
  const meta = { subject: 'Signali i sistemi', title: 'Fourierov red', label: '4' }
  const deps: Deps = {
    provider: evalProvider(key),
    privateFree: true,
    countRecentRuns: async () => 0,
    logRun: async () => {},
  }
  try {
    if (vars.task === 'material-summary') {
      const result = await generate(deps, summaryRequest(meta, text, 'bs'))
      return {
        output: normalizeSummary(result.data, pages),
        tokenUsage: { prompt: result.inputTokens, completion: result.outputTokens },
      }
    }
    const result = await generate(deps, cardsRequest(meta, 'text', text, 'bs'))
    return {
      output: { cards: normalizeCards(result.data, pages) },
      tokenUsage: { prompt: result.inputTokens, completion: result.outputTokens },
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  }
}

/** tutor explain / grade on the same chapter text, as the function sends it. */
async function tutor(vars: Vars) {
  const key = process.env.GEMINI_API_KEY ?? (process.env.EVAL_MODEL ? 'chain' : undefined)
  if (!key) return { error: 'tutor evals need GEMINI_API_KEY' }
  const text = readFileSync(new URL(`./fixtures/${vars.fixture}`, import.meta.url), 'utf8')
  const m = { subject: 'Signali i sistemi', title: 'Fourierov red', label: '4', text }
  const unit_id = '11111111-1111-4111-8111-111111111111'
  const deps: Deps = {
    provider: evalProvider(key),
    privateFree: true,
    countRecentRuns: async () => 0,
    logRun: async () => {},
  }
  try {
    if (vars.task === 'tutor-explain') {
      const result = await generate(
        deps,
        explainRequest(m, {
          op: 'explain',
          unit_id,
          locale: 'bs',
          question: vars.question ?? '',
          history: [],
        }),
      )
      return { output: normalizeExplain(result.data, text) }
    }
    const result = await generate(
      deps,
      gradeRequest(m, {
        op: 'grade',
        unit_id,
        locale: 'bs',
        question: vars.question ?? '',
        reference: vars.reference ?? null,
        answer: vars.answer ?? '',
      }),
    )
    return { output: normalizeGrade(result.data, text) }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) }
  }
}

export default class ParseDocumentProvider {
  id() {
    return 'hoot-parse-document'
  }

  async callApi(_prompt: string, context: { vars: Vars }) {
    const vars = context.vars
    if (vars.task === 'find-toc') return await findToc(vars)
    if (vars.task === 'material-summary' || vars.task === 'material-cards')
      return await material(vars)
    if (vars.task === 'tutor-explain' || vars.task === 'tutor-grade') return await tutor(vars)
    const { kind, fixture } = vars
    const path = new URL(`./fixtures/${fixture}`, import.meta.url)
    const isImage = fixture.endsWith('.png')
    const req: ParseDocumentRequest = {
      document_id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      kind,
      locale: 'bs',
      today: '2026-10-20',
      // A form feed separates pages in a text fixture (the 15-page study plan).
      text: isImage
        ? null
        : readFileSync(path, 'utf8')
            .split('\f')
            .map((text, i) => ({ page: i + 1, text })),
      file: isImage ? { path: 'eval/fixture.png', media_type: 'image/png' } : null,
      subjects: SUBJECTS,
    }
    try {
      const key = process.env.GEMINI_API_KEY ?? (process.env.EVAL_MODEL ? 'chain' : undefined)
      if (key && vars.task && vars.task !== 'parse-document') {
        const files = isImage
          ? [{ mediaType: 'image/png' as const, base64: readFileSync(path).toString('base64') }]
          : []
        const { output, result } = await contentCall(
          vars,
          {
            provider: evalProvider(key),
            privateFree: true,
            countRecentRuns: async () => 0,
            logRun: async () => {},
          },
          isImage ? null : readFileSync(path, 'utf8'),
          files,
        )
        return {
          output,
          tokenUsage: { prompt: result.inputTokens, completion: result.outputTokens },
        }
      }
      if (vars.task && vars.task !== 'parse-document')
        return { error: 'parse-toc and parse-questions evals need GEMINI_API_KEY' }
      if (key) {
        const files = isImage
          ? [{ mediaType: 'image/png' as const, base64: readFileSync(path).toString('base64') }]
          : []
        const result = await generate(
          {
            provider: evalProvider(key),
            privateFree: true,
            countRecentRuns: async () => 0,
            logRun: async () => {},
          },
          parseRequest(req, files),
        )
        return {
          output: normalizeParse(req, result.data),
          tokenUsage: { prompt: result.inputTokens, completion: result.outputTokens },
        }
      }
      const url = process.env.HOOT_EVAL_URL
      const token = process.env.HOOT_EVAL_TOKEN
      if (!url || !token)
        return { error: 'Set GEMINI_API_KEY (or HOOT_EVAL_URL + HOOT_EVAL_TOKEN)' }
      if (isImage) return { error: 'Image fixtures need GEMINI_API_KEY' }
      const res = await fetch(`${url}/functions/v1/parse-document`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${token}`,
          apikey: process.env.HOOT_EVAL_ANON_KEY ?? '',
        },
        body: JSON.stringify(req),
      })
      const body = await res.json()
      return res.ok ? { output: body } : { error: JSON.stringify(body) }
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) }
    }
  }
}
