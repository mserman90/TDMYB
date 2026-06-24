const fs = require('fs');
const content = fs.readFileSync('stats.html', 'utf8');
const match = content.match(/window\.data = (.*?);<\/script>/);
if (match) {
  const data = JSON.parse(match[1]);
  // traverse node tree
  function getModules(node) {
      let mods = [];
      if (node.children) {
          node.children.forEach(c => mods = mods.concat(getModules(c)));
      } else if (node.cachedSize || node.renderedLength) {
          mods.push(node);
      }
      return mods;
  }
  const allMods = [];
  data.forEach(chunk => {
      allMods.push(...getModules(chunk));
  });
  allMods.sort((a,b) => (b.renderedLength || b.cachedSize || 0) - (a.renderedLength || a.cachedSize || 0));
  allMods.slice(0, 10).forEach(m => console.log(m.id || m.name, m.renderedLength || m.cachedSize));
}
