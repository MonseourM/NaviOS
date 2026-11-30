NaviCodeLanguagePacks.register('org.navicode.glimmer', ({CM}) =>
  CM.StreamLanguage.define({
    token(stream) {
      if (stream.match('//')) { stream.skipToEnd(); return 'comment'; }
      if (stream.match(/^(glow|dim|return)\b/)) return 'keyword';
      if (stream.match(/^\d+(?:\.\d+)?/)) return 'number';
      if (stream.match(/^"(?:[^"\\]|\\.)*"/)) return 'string';
      stream.next();
      return null;
    }
  })
);
