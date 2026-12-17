import { tools } from './press.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
const cases = [
  {
    id: 'notebook-brief',
    want: '# Test\nCell 2\nprint(1)',
    other: '{"cells":[]}',
    expected: '',
  },
]
for (const [i, t] of tools.entries()) {
  const c = cases[i]
  test(t.id + ' demo', () => assert.equal(t.fn(t.input), c.want))
  test(t.id + ' boundary', () => assert.equal(t.fn(c.other), c.expected))
}
test('browser script parses', () =>
  new Script(
    readFileSync(new URL('./index.html', import.meta.url), 'utf8')
      .split('<script>')[1]
      .split('</script>')[0],
  ))
