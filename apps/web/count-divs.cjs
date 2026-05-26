const ts = require("typescript");
const fs = require("fs");

const filePath = "app/(dashboard)/mobile/page.tsx";
const sourceCode = fs.readFileSync(filePath, "utf8");

const scanner = ts.createScanner(ts.ScriptTarget.Latest, true, ts.LanguageVariant.JSX, sourceCode);

let token = scanner.scan();
let divBalance = 0;
const divStack = [];

function getLineAndCol(pos) {
  let line = 1;
  let col = 1;
  for (let i = 0; i < pos; i++) {
    if (sourceCode[i] === "\n") {
      line++;
      col = 1;
    } else {
      col++;
    }
  }
  return { line, col };
}

while (token !== ts.SyntaxKind.EndOfFileToken) {
  const start = scanner.getTokenStart();
  
  if (token === ts.SyntaxKind.LessThanToken) {
    token = scanner.scan();
    if (token === ts.SyntaxKind.Identifier) {
      const tagName = scanner.getTokenValue();
      if (tagName === "div") {
        const { line, col } = getLineAndCol(start);
        divBalance++;
        divStack.push({ line, col });
      }
    }
    continue;
  } else if (token === ts.SyntaxKind.LessThanSlashToken) {
    token = scanner.scan();
    if (token === ts.SyntaxKind.Identifier) {
      const tagName = scanner.getTokenValue();
      if (tagName === "div") {
        const { line, col } = getLineAndCol(start);
        divBalance--;
        if (divStack.length > 0) {
          divStack.pop();
        } else {
          console.log(`Extra </div> closed at line ${line}:${col} without opening!`);
        }
      }
    }
    continue;
  } else if (token === ts.SyntaxKind.SlashGreaterThanToken) {
    // If it was a self-closing div like <div />, it was pushed as opening, so we pop it
    // Wait, let's see: we pushed it on LessThanToken, but if it ends with /> we pop it
    // Wait, let's see if the tag stack had a div at the top
    if (divStack.length > 0) {
      divBalance--;
      divStack.pop();
    }
  }
  
  token = scanner.scan();
}

console.log("\n--- div tag balance check ---");
console.log("Final div balance:", divBalance);
if (divStack.length > 0) {
  console.log("Unclosed divs opened at lines:");
  divStack.forEach(d => console.log(`  Line ${d.line}:${d.col}`));
}
