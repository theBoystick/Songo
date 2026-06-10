const fs = require('fs');

// Mock window and document since we're in Node
global.window = {};
global.document = {
    getElementById: (id) => ({
        innerText: '',
        classList: { add: () => {}, remove: () => {} },
        setAttribute: () => {},
        querySelector: () => ({ innerText: '', innerHTML: '' })
    })
};

// Read app.js content and eval it
const appJsCode = fs.readFileSync('/home/boyz/Documents/Songo/app.js', 'utf8');
eval(appJsCode);

console.log("State at start:", state);
console.log("Validating Sud playing S3 (index 10):", checkMoveValidity('Sud', 10));

saveStateToHistory();
executeMove('Sud', 10);
console.log("State after Sud playing S3:", state);

console.log("Check game over:", checkGameOver());
switchPlayer();
console.log("State after switching player:", state);
