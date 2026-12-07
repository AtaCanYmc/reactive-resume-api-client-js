Output assets/demo.gif
Set Shell "zsh"
Set FontSize 14
Set Width 1150
Set Height 680
Set Theme "Catppuccin Mocha"
Set Padding 20
Set TypingSpeed 35ms

Hide
Type "export RXRESUME_URL=http://localhost:3000"
Enter
Sleep 500ms
Show

Type "node dist/cli/index.js --help"
Enter
Sleep 2s

Type "node dist/cli/index.js health"
Enter
Sleep 2s

Type "node dist/cli/index.js resumes list"
Enter
Sleep 2s

Type "node dist/cli/index.js documents counts"
Enter
Sleep 2s

Type `echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/cli/index.js mcp | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.result.tools.map(t=>t.name).join(', '))"`
Enter
Sleep 2.5s
