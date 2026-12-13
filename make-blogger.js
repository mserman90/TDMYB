import fs from 'fs';

const indexHtml = fs.readFileSync('dist/index.html', 'utf8');

// Extract head and body contents
const headMatch = indexHtml.match(/<head>([\s\S]*?)<\/head>/i);
const headEndIndex = indexHtml.indexOf('</head>');
const afterHead = headEndIndex !== -1 ? indexHtml.slice(headEndIndex) : indexHtml;
const bodyMatch = afterHead.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

let headContent = headMatch ? headMatch[1] : '';
let bodyContent = bodyMatch ? bodyMatch[1] : '';

let originalTitle = 'TDMYMB';
const titleMatch = indexHtml.match(/<title>([\s\S]*?)<\/title>/i);
if (titleMatch) {
  originalTitle = titleMatch[1];
}

const scriptReplacer = function (match, attrs, content) {
  if (!content || content.trim() === '') return match;

  // Preserve JSON-LD structured data cleanly inside <head> or <body>
  if (/application\/ld\+json/i.test(attrs)) {
    const safeJson = content.replace(/]]>/g, ']]]]><![CDATA[>');
    return `<script type="application/ld+json">\n/*<![CDATA[*/\n${safeJson}\n/*]]>*/\n</script>`;
  }

  // Blogger XML string protection for executable JS bundles
  const safeContent = content
    .replace(/<\/script>/gi, '<\\/script>')
    .replace(/]]>/g, ']]]]><![CDATA[>')
    .replace(/<head>/gi, '\\x3Chead\\x3E')
    .replace(/<\/head>/gi, '\\x3C/head\\x3E')
    .replace(/<html>/gi, '\\x3Chtml\\x3E')
    .replace(/<\/html>/gi, '\\x3C/html\\x3E')
    .replace(/<body>/gi, '\\x3Cbody\\x3E')
    .replace(/<\/body>/gi, '\\x3C/body\\x3E');

  const typeAttr = attrs.includes('type="module"') ? 'type="module"' : 'type="text/javascript"';
  return `<script ${typeAttr}>\n/*<![CDATA[*/\n${safeContent}\n/*]]>*/\n</script>`;
};

// Extract executable <script> tags from head and move to end of body (keep JSON-LD in head)
const extractedScripts = [];
headContent = headContent.replace(
  /<script([^>]*)>([\s\S]*?)<\/script>/gi,
  function (match, attrs, content) {
    if (/application\/ld\+json/i.test(attrs)) {
      const safeJson = content.replace(/]]>/g, ']]]]><![CDATA[>');
      return `<script type='application/ld+json'><![CDATA[${safeJson}]]></script>`;
    }
    extractedScripts.push({ attrs, content });
    return '';
  }
);

bodyContent = bodyContent.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, scriptReplacer);

// Clean up style tags in both head and body
const styleReplacer = function (match, attrs, content) {
  const safeContent = content.replace(/]]>/g, ']]]]><![CDATA[>');
  return `<style>\n/*<![CDATA[*/\n${safeContent}\n/*]]>*/\n</style>`;
};
headContent = headContent.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, styleReplacer);
bodyContent = bodyContent.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, styleReplacer);

extractedScripts.forEach((script) => {
  bodyContent +=
    '\n' +
    scriptReplacer(
      `<script${script.attrs}>${script.content}</script>`,
      script.attrs,
      script.content
    );
});

// Clean up duplicate meta/title and normalize XHTML self-closing tags for Blogger XML parser
headContent = headContent.replace(/<meta\s+charset=["']UTF-8["']\s*\/?>/gi, '');
headContent = headContent.replace(/<meta\s+name=["']viewport["'][^>]*\/?>/gi, '');
headContent = headContent.replace(/<title>[\s\S]*?<\/title>/gi, '');

// Normalize bare `crossorigin` boolean attribute into valid XML `crossorigin="anonymous"`
headContent = headContent.replace(/\scrossorigin(?=\s|>|\/)/gi, ' crossorigin="anonymous"');

headContent = headContent.replace(/<meta([^>]+?)(?<!\/)>/gi, '<meta$1 />');
headContent = headContent.replace(/<link([^>]+?)(?<!\/)>/gi, '<link$1 />');
bodyContent = bodyContent.replace(/<img([^>]+?)(?<!\/)>/gi, '<img$1 />');

const bloggerTemplate = `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' expr:dir='data:blog.languageDirection' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
    <b:skin><![CDATA[
      /* Required by Blogger */
      body { margin: 0; }
    ]]></b:skin>
    <meta charset='utf-8'/>
    <meta content='width=device-width, initial-scale=1' name='viewport'/>
    <title>${originalTitle}</title>
    ${headContent}
</head>
<body>
    ${bodyContent}
    <div style="display:none; visibility:hidden; height:0px;">
        <b:section class='main' id='main' showaddelement='yes'>
            <b:widget id='Blog1' locked='true' title='Blog' type='Blog' version='1'>
              <b:includable id='main'></b:includable>
            </b:widget>
        </b:section>
    </div>
</body>
</html>`;

fs.mkdirSync('release', { recursive: true });
fs.writeFileSync('release/blogger-tema.xml', bloggerTemplate);
fs.writeFileSync('release/blogger-tema.txt', bloggerTemplate);
fs.writeFileSync('dist/blogger-tema.xml', bloggerTemplate);
fs.writeFileSync('dist/blogger-tema.txt', bloggerTemplate);
console.log('Blogger theme XML & TXT created cleanly in dist/ and release/ folders.');
