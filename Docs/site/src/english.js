// Share page order, anchors, API declarations and examples with the Russian manual.
const messages = require('./manual/english.json');
const {ru} = require('./manual/catalog.json');

function translate(text) {
  if (!/[а-яё]/i.test(text)) return text;
  const [,prefix,source,suffix] = text.match(/^(\s*(?:(?:\/\/|#|—)\s+)?)(.*?)( По умолчанию:\s*|\s*)$/);
  const value = messages[source];
  if (!value) throw new Error('Missing English translation: ' + source);
  return prefix + value + suffix.replace('По умолчанию:', 'Default:');
}

const en = ru.map(page => ({
  ...page, lang: 'en', route: page.home ? '/en/' : page.route.replace(/^\/ru\//, '/en/'),
  label: translate(page.label), group: translate(page.group), title: translate(page.label)
}));

function englishPage(doc) {
  const page = en.find(item => item.key === doc.key);
  // Markup is generated locally. Translate text nodes, not tags, IDs or URLs.
  const body = doc.body
    .replaceAll('href="/ru/', 'href="/en/')
    .replaceAll('href="/"', 'href="/en/"')
    .replaceAll('title="Ссылка на этот заголовок"', 'title="Link to this heading"')
    .replace(/<[^>]+>|[^<\n]+/g, part => part.startsWith('<') ? part : translate(part));
  return {
    ...page, body, title: translate(doc.title),
    lead: doc.home ? translate(doc.lead) : '',
    toc: doc.toc.map(([id, label, level]) => [id, translate(label), level])
  };
}

module.exports = {en, englishPage};
