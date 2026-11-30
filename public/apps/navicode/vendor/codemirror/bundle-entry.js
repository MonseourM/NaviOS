import {
  EditorView,
  basicSetup,
  minimalSetup
} from "codemirror";

import {
  EditorState,
  StateEffect,
  StateField,
  Compartment
} from "@codemirror/state";

import {
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightSpecialChars,
  placeholder
} from "@codemirror/view";

import {
  HighlightStyle,
  syntaxHighlighting,
  defaultHighlightStyle,
  indentOnInput,
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentUnit
} from "@codemirror/language";

import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab
} from "@codemirror/commands";

import {
  search,
  searchKeymap,
  openSearchPanel,
  closeSearchPanel,
  gotoLine,
  highlightSelectionMatches
} from "@codemirror/search";

import {
  autocompletion,
  completionKeymap,
  closeBrackets,
  closeBracketsKeymap
} from "@codemirror/autocomplete";

import {
  lintGutter,
  lintKeymap,
  linter,
  setDiagnostics
} from "@codemirror/lint";

import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { html, htmlLanguage } from "@codemirror/lang-html";
import { css, cssLanguage } from "@codemirror/lang-css";
import { json, jsonLanguage } from "@codemirror/lang-json";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { xml, xmlLanguage } from "@codemirror/lang-xml";
import { python, pythonLanguage } from "@codemirror/lang-python";

import { StreamLanguage } from "@codemirror/language";
import { yaml } from "@codemirror/legacy-modes/mode/yaml";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { properties } from "@codemirror/legacy-modes/mode/properties";

import { tags } from "@lezer/highlight";


const NaviCodeMirror = {
  EditorView,
  EditorState,
  StateEffect,
  StateField,
  Compartment,

  basicSetup,
  minimalSetup,

  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightSpecialChars,
  placeholder,

  syntaxHighlighting,
  defaultHighlightStyle,
  indentOnInput,
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentUnit,

  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,

  search,
  searchKeymap,
  openSearchPanel,
  closeSearchPanel,
  gotoLine,
  highlightSelectionMatches,

  autocompletion,
  completionKeymap,
  closeBrackets,
  closeBracketsKeymap,

  lintGutter,
  lintKeymap,
  linter,
  setDiagnostics,

  javascript,
  javascriptLanguage,
  html,
  htmlLanguage,
  css,
  cssLanguage,
  json,
  jsonLanguage,
  markdown,
  markdownLanguage,
  xml,
  xmlLanguage,
  python,
  pythonLanguage,

  StreamLanguage,
  legacyModes: {
    yaml: StreamLanguage.define(yaml),
    shell: StreamLanguage.define(shell),
    properties: StreamLanguage.define(properties)
  },

  HighlightStyle,
  tags
};

globalThis.NaviCodeMirror = NaviCodeMirror;

export default NaviCodeMirror;
export {
  EditorView,
  EditorState,
  StateEffect,
  StateField,
  Compartment,
  basicSetup,
  minimalSetup
};