const tools = [
  {
    ...{
      id: 'notebook-brief',
      desc: 'Extract Markdown headings and code cell sources from Jupyter notebooks, dropping execution outputs.',
      input:
        '{"cells":[{"cell_type":"markdown","source":["# Test"]},{"cell_type":"code","source":"print(1)","outputs":[1]}]}',
      group: 'Data',
    },
    fn: (s) =>
      JSON.parse(s)
        .cells.flatMap((c, i) => {
          const t = Array.isArray(c.source) ? c.source.join('') : c.source
          return c.cell_type === 'code'
            ? ['Cell ' + (i + 1) + '\n' + t.trimEnd()]
            : c.cell_type === 'markdown'
              ? t.match(/^#{1,6} .+$/gm) || []
              : []
        })
        .join('\n'),
  },
]

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
export { tools }
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const args = process.argv.slice(2)
    if (args[0] === '--list' || args[0] === '--help') {
      console.log(tools.map((t) => t.id + '  ' + t.desc).join('\n'))
    } else {
      const names =
        tools.length === 1 ? [tools[0].id] : (args.shift() || '').split(',')
      const chain = names.map((n) => tools.find((t) => t.id === n))
      if (chain.includes(undefined) || args.length > 1)
        throw Error('Check arguments with --list')
      let text =
        args[0] === '--demo'
          ? chain[0].input
          : readFileSync(!args.length || args[0] === '-' ? 0 : args[0], 'utf8')
      for (const tool of chain) text = tool.fn(text.replaceAll('\r\n', '\n'))
      process.stdout.write(text + (text.endsWith('\n') || !text ? '' : '\n'))
    }
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
