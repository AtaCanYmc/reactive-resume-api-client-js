Output assets/demo.gif
Set Shell "zsh"
Set FontSize 14
Set Width 1100
Set Height 650
Set Theme "Catppuccin Mocha"
Set Padding 20

Type "node dist/cli/index.js --help"
Enter
Sleep 2.5s

Type "RXRESUME_URL=http://localhost:3000 node dist/cli/index.js health"
Enter
Sleep 2s

Type "RXRESUME_URL=http://localhost:3000 node dist/cli/index.js resumes list"
Enter
Sleep 2s

Type "RXRESUME_URL=http://localhost:3000 node dist/cli/index.js documents counts"
Enter
Sleep 2.5s
