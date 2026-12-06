const test=require('node:test'),assert=require('node:assert/strict'),{resolve}=require('../assets/components/shortcuts.js');
const cases=[
  [
    "ArrowRight",
    {
      "activator": true
    },
    "next"
  ],
  [
    "ArrowLeft",
    {
      "activator": true
    },
    "prev"
  ],
  [
    " ",
    {
      "activator": true
    },
    null
  ],
  [
    " ",
    {},
    "next"
  ],
  [
    "ArrowRight",
    {
      "range": true
    },
    null
  ],
  [
    "PageDown",
    {
      "range": true
    },
    "next"
  ],
  [
    "PageUp",
    {
      "range": true
    },
    "prev"
  ],
  [
    "r",
    {
      "range": true
    },
    "red"
  ],
  [
    "p",
    {
      "range": true
    },
    "pointer"
  ],
  [
    "f",
    {
      "activator": true
    },
    "fullscreen"
  ],
  [
    "R",
    {},
    "red"
  ],
  [
    "r",
    {
      "editable": true
    },
    null
  ],
  [
    "r",
    {
      "dialog": true
    },
    null
  ],
  [
    "r",
    {
      "select": true
    },
    null
  ],
  [
    "?",
    {},
    "help"
  ],
  [
    "Escape",
    {},
    "pointer"
  ],
  [
    "Dead",
    {},
    null
  ],
  [
    "constructor",
    {},
    null
  ]
];
for(const [key,context,want] of cases)test(JSON.stringify([key,context]),()=>assert.equal(resolve({key},context),want));
for(const [e,want] of [[{"key":"z","metaKey":true},"undo"],[{"key":"Z","metaKey":true,"shiftKey":true},"redo"],[{"key":"r","isComposing":true},null],[{"key":"r","keyCode":229},null],[{"key":"r","altKey":true},null],[{"key":"r","ctrlKey":true},null],[{"key":"r","defaultPrevented":true},null],[{"key":"あ","code":"KeyR"},"red"]])test(JSON.stringify(e),()=>assert.equal(resolve(e),want));
