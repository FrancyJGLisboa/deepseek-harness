import { describe, expect, it } from 'vitest'
import { findDeadCitations } from './verify-prose-citations.ts'

/** Rule ids reported for one source, in source order. */
function rulesFor(file: string, source: string): string[] {
  return findDeadCitations(file, source).map(citation => citation.rule)
}

describe('committed-artifact citation policy', () => {
  it('rejects every citation form whose referent exists only in a session', () => {
    const source = [
      'The bound follows from (decision 12) and stays fixed.',
      'Raised as (audit C2) during the sweep.',
      'The design §4.7 draft disagrees with plan §1.4.',
      'Settled against the design ledger.',
      'The (B ruling) governs the fallback.',
    ].join('\n')

    const citations = findDeadCitations('docs/subject.md', source)

    expect(citations.map(({ file, line, rule }) => ({ file, line, rule }))).toEqual([
      { file: 'docs/subject.md', line: 1, rule: 'decision-ordinal' },
      { file: 'docs/subject.md', line: 2, rule: 'audit-code' },
      { file: 'docs/subject.md', line: 3, rule: 'draft-section' },
      { file: 'docs/subject.md', line: 4, rule: 'design-ledger' },
      { file: 'docs/subject.md', line: 5, rule: 'session-ruling' },
    ])
    expect(citations.filter(citation => citation.help === '')).toEqual([])
  })

  it('preserves the keep rules the purge calibrated', () => {
    const source = [
      'The BaseContainer tier (T1) falls back to T3 on older builds.',
      'Cache behavior follows RFC 9110 §10.1.5.',
      'Token rules live in web-styling.md §3.',
      'Issue #1470 owns the follow-up.',
      'Without the guard, the second listener observes a disposed fiber.',
      'The old connection drains before the new one accepts.',
    ].join('\n')

    expect(findDeadCitations('docs/subject.md', source)).toEqual([])
  })

  it('reads a quoted form as the subject, not a use', () => {
    expect(rulesFor('docs/subject.md', 'The banned form is `(decision 7)` in durable prose.')).toEqual([])
    expect(rulesFor('docs/subject.md', ['```md', 'See (decision 7).', '```'].join('\n'))).toEqual([])
    expect(rulesFor('docs/subject.md', 'See (decision 7) for context.')).toEqual(['decision-ordinal'])
  })

  it('leaves frozen and calibration sources alone', () => {
    const source = 'Settled by (decision 12).'

    expect(findDeadCitations('.agents/notes/archived/process/sealed.md', source)).toEqual([])
    expect(findDeadCitations('.agents/skills/dsh-trim-cot-leakage/references/examples.md', source)).toEqual([])
    expect(findDeadCitations('vendor/upstream/readme.md', source)).toEqual([])
    expect(rulesFor('.agents/notes/implemented/process/active.md', source)).toEqual(['decision-ordinal'])
  })
})
