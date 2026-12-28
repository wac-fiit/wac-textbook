const   fs=require('fs'),
        os=require('os'),
        p=require('path');
const links=fs.readFileSync('book-src/_links.md','utf8');
fs.writeFileSync('.crossnote/parser.js',`
({
  onWillParseMarkdown: async function(markdown) {
    const links =`+  JSON.stringify(links) + `;
    return markdown + "\\n\\n" + links ;
  },
  onDidParseMarkdown: async function(html) {
    return html;
  },
});
`);