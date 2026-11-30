# NaviCode custom language profiles

Open **More > Language support** to inspect built-in languages or install a local declarative profile. A profile associates file extensions with keyword, type, comment, number, operator, and string tokenization.

Profiles are JSON data, not JavaScript. They are stored in NaviOS preferences under `navicode-language-profiles-v1`, can be removed by the user, and take precedence over a built-in profile when they claim the same extension.

Example:
```json
{
  "name": "My Language",
  "extensions": ["mine", "mlg"],
  "keywords": ["if", "else", "return"],
  "types": ["String", "Number"],
  "lineComment": "//",
  "blockComment": ["/*", "*/"],
  "stringDelimiters": ["\"", "'"]
}
```

This supports syntax coloring and file recognition. Full parsers, custom autocomplete providers, formatters, linters, debuggers, or executable CodeMirror extensions must still be reviewed and bundled with NaviOS as trusted code.
