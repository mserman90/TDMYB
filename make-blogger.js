import fs from 'fs';

const indexHtml = fs.readFileSync('dist/index.html', 'utf8');

// extract head and body contents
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

const scriptReplacer = function(match, attrs, content) {
    if (!content || content.trim() === '') return match;
    
    // Blogger string protection
    let safeContent = content
        .replace(/<\/script>/gi, '<\\/script>')
        .replace(/]]>/g, ']]]]><![CDATA[>') // Correct CDATA escape
        .replace(/<head>/gi, '\\x3Chead\\x3E')
        .replace(/<\/head>/gi, '\\x3C/head\\x3E')
        .replace(/<html>/gi, '\\x3Chtml\\x3E')
        .replace(/<\/html>/gi, '\\x3C/html\\x3E')
        .replace(/<body>/gi, '\\x3Cbody\\x3E')
        .replace(/<\/body>/gi, '\\x3C/body\\x3E');

    const typeAttr = attrs.includes('type="module"') ? 'type="module"' : 'type="text/javascript"';
    return `<script ${typeAttr}>\n/*<![CDATA[*/\n${safeContent}\n/*]]>*/\n</script>`;
};

// Strip <script> from head and move to body to prevent execution before DOM is ready
let extractedScripts = [];
headContent = headContent.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, function(match, attrs, content) {
    extractedScripts.push({ attrs, content });
    return ''; // Remove from head
});

bodyContent = bodyContent.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, scriptReplacer);

// Clean up style tags in BOTH head and body, removing invalid attributes like rel/crossorigin
const styleReplacer = function(match, attrs, content) {
    let safeContent = content.replace(/]]>/g, ']]]]><![CDATA[>');
    return `<style>\n/*<![CDATA[*/\n${safeContent}\n/*]]>*/\n</style>`;
};
headContent = headContent.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, styleReplacer);
bodyContent = bodyContent.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, styleReplacer);

// Append headless scripts to bodyContent
extractedScripts.forEach(script => {
    bodyContent += '\n' + scriptReplacer(`<script${script.attrs}>${script.content}</script>`, script.attrs, script.content);
});

// Clean up self closing tags
headContent = headContent.replace(/<meta charset="UTF-8"\s*\/?>/gi, '');
headContent = headContent.replace(/<title>[\s\S]*?<\/title>/gi, '');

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

fs.writeFileSync('public/blogger-tema.xml', bloggerTemplate);
fs.writeFileSync('dist/blogger-tema.xml', bloggerTemplate);
fs.writeFileSync('public/blogger-tema.txt', bloggerTemplate);
fs.writeFileSync('dist/blogger-tema.txt', bloggerTemplate);
console.log("Blogger theme XML creating in public and dist folders, plus TXT copies!");
