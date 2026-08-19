/**
 * Reject citations of artifacts no reader at HEAD can open: decision ordinals,
 * audit item codes, uncommitted draft sections, and session ruling vocabulary.
 *
 * The rule and its rationale live in the
 * [committed-artifact-citations Agent Note](../.agents/notes/implemented/process/2026-08-09-committed-artifact-citations.md).
 * That note defers a gate over the full leakage vocabulary because the
 * vocabulary is unbounded natural language; this gate covers only the forms
 * that carry a session-local ordinal, where a match cannot be legitimate prose.
 * Phase labels are deliberately absent: `T1` and `T3` name externally cited
 * container tiers in the Windows sandbox note, so a bare ordinal-letter pattern
 * rejects valid text.
 * @module scripts/verify-prose-citations
 */

import { readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isArchivedAgentNotePath, uniqueRepoFiles } from './repo-files.ts'

const root = resolve(import.meta.dirname, '..')

/** Authored prose surfaces: Markdown and the comments inside repo TypeScript. */
const PATTERNS = [
  '*.md',
  'docs/**/*.md',
  '.agents/**/*.md',
  'packages/**/*.md',
  'apps/**/*.md',
  'examples/**/*.md',
  'packages/**/*.ts',
  'packages/**/*.tsx',
  'apps/**/*.ts',
  'apps/**/*.tsx',
  'examples/**/*.ts',
  'scripts/*.ts',
]

/** Documents that quote the banned forms as their subject rather than using them. */
const CALIBRATION_PATHS = [
  '.agents/skills/dsh-trim-cot-leakage/',
  '.agents/notes/implemented/process/2026-08-09-committed-artifact-citations.md',
  '.agents/notes/implemented/process/2026-08-09-committed-artifact-citations.zh.md',
  'scripts/verify-prose-citations.ts',
  'scripts/verify-prose-citations.spec.ts',
]

/** Paths outside evolving authored prose, plus the documents that quote the rule. */
const isExcluded = (p: string): boolean =>
  p.startsWith('vendor/')
  || p.includes('node_modules/')
  || p.includes('/lib/')
  || p.endsWith('.d.ts')
  || isArchivedAgentNotePath(p)
  || CALIBRATION_PATHS.some(prefix => p.startsWith(prefix))

/** One banned citation form and the diagnostic naming its committed replacement. */
interface CitationRule {
  /** Stable identifier reported with each violation. */
  id: string
  /** Matched independently against each redacted line. */
  pattern: RegExp
  /** What to write instead. */
  help: string
}

/** Citation forms whose referent exists only in an authoring session. */
const CITATION_RULES: readonly CitationRule[] = [
  {
    id: 'decision-ordinal',
    pattern: /\(decision \d/i,
    help: 'cite the deciding Agent Note by title and path, or restate the decision so it stands alone',
  },
  {
    id: 'audit-code',
    pattern: /\(audit [A-Z]\d/,
    help: 'no audit document owns these codes; restate the finding as a fact',
  },
  {
    id: 'draft-section',
    pattern: /\b(?:design|plan|spec) §/i,
    help: 'cite a committed document that owns its section numbering, or restate the content',
  },
  {
    id: 'design-ledger',
    pattern: /design ledger/i,
    help: 'name the committed Agent Note that records the decision',
  },
  {
    id: 'session-ruling',
    pattern: /\([A-Z] ruling/,
    help: 'state the rule; a session ruling has no committed owner',
  },
]

/** One rejected citation. */
export interface DeadCitation {
  /** Repository-relative file containing the citation. */
  file: string
  /** One-based source line. */
  line: number
  /** Identifier of the rule the line violates. */
  rule: string
  /** What to write instead. */
  help: string
}

/**
 * Blank the spans where quoting a banned form is the point rather than a use:
 * fenced blocks and inline code.
 * @param source - full file text.
 * @returns one entry per source line, with code spans removed.
 */
function redactCode(source: string): string[] {
  let fenced = false
  return source.split('\n').map((line) => {
    if (/^\s*(?:```|~~~)/.test(line)) {
      fenced = !fenced
      return ''
    }
    return fenced ? '' : line.replaceAll(/`[^`]*`/g, '')
  })
}

/**
 * Locate citations of session-local artifacts in one authored file.
 * @param file - repository-relative path used in diagnostics.
 * @param source - text to inspect.
 * @returns every rejected citation in source order.
 */
export function findDeadCitations(file: string, source: string): DeadCitation[] {
  if (isExcluded(file)) return []

  const citations: DeadCitation[] = []
  for (const [index, line] of redactCode(source).entries()) {
    for (const rule of CITATION_RULES) {
      if (rule.pattern.test(line)) citations.push({ file, line: index + 1, rule: rule.id, help: rule.help })
    }
  }
  return citations
}

const invokedPath = process.argv[1]
const isMain = invokedPath !== undefined && import.meta.url === pathToFileURL(resolve(invokedPath)).href
if (isMain) {
  const files = uniqueRepoFiles(root, PATTERNS, isExcluded)
  const citations = files.flatMap(file =>
    findDeadCitations(relative(root, file.abs).replaceAll('\\', '/'), readFileSync(file.abs, 'utf8')))

  if (citations.length === 0) {
    console.log(`verify-prose-citations: ${String(files.length)} file(s) checked, every citation resolves at HEAD.`)
  } else {
    console.error('verify-prose-citations: citations of artifacts that do not exist at HEAD:')
    for (const c of citations) console.error(`  ${c.file}:${String(c.line)}  [${c.rule}] ${c.help}`)
    process.exitCode = 1
  }
}
