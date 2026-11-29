function topic(slug, order, module, level, title, summary, explanation, opts = {}) {
  const examples = opts.examples || [
    {
      title: 'Example',
      code: opts.syntaxCode || '',
      output: opts.expectedOutput || '',
    },
  ];
  return {
    id: `${slug}-lesson-${order}`,
    order,
    module,
    level,
    title,
    summary,
    note: opts.note || '',
    analogy: opts.analogy || '',
    explanation,
    steps: opts.steps || [],
    examples,
    syntaxCode: examples[0]?.code || opts.syntaxCode || '',
    expectedOutput: examples[0]?.output || opts.expectedOutput || '',
    lineByLine: opts.lineByLine || [],
    keyTakeaways: opts.keyTakeaways || [],
    tryItPrompt: opts.tryItPrompt || 'Edit the example above and click Run Code to experiment.',
  };
}

module.exports = { topic };
