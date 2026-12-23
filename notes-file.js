// The format of all-notes.md: every note starts with a marker line
const MARK = '<!-- note -->';

function parse(text) {
  const parts = text.replace(/\r\n/g, '\n').split(/^<!-- note -->$/m);
  const preamble = parts.shift().trim();
  const notes = parts.map(part => {
    const lines = part.replace(/^\n/, '').split('\n');
    const title = lines[0].startsWith('# ') ? lines.shift().slice(2) : 'Untitled';
    const tags = lines[0]?.startsWith('Tags:') ? cleanTags(lines.shift().slice(5)) : [];
    if (lines[0] === '') lines.shift();
    const body = lines.join('\n').replace(/\n+$/, '').replace(/^\\(\\*<!-- note -->)$/gm, '$1');
    return { title, tags, body };
  });
  // Keep any text typed above the first marker
  if (preamble) notes.unshift({ title: 'Untitled', tags: [], body: preamble });
  return notes;
}

function cleanTags(text) {
  return [...new Set(text.split(',').map(t => t.trim().replace(/^#/, '').toLowerCase()).filter(Boolean))];
}

function serialize(notes) {
  return notes.map(n => {
    const body = n.body.replace(/^(\\*<!-- note -->)$/gm, '\\$1');
    const title = n.title.replace(/[\r\n]+/g, ' ');
    return `${MARK}\n# ${title}\nTags: ${n.tags.join(', ')}\n\n${body}\n\n`;
  }).join('');
}

module.exports = { parse, serialize, cleanTags };
