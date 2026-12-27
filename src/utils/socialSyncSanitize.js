function sanitizeText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|\/)/i.test(trimmed) && !/^javascript:/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function sanitizeScopedCss(rawCss) {
  if (typeof rawCss !== 'string' || !rawCss.trim()) return '';
  const cleaned = rawCss
    .replace(/<\/?style[^>]*>/gi, '')
    .replace(/@import[^;]*;?/gi, '')
    .replace(/expression\s*\([^)]*\)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/behavior\s*:[^;]*;?/gi, '')
    .replace(/-moz-binding\s*:[^;]*;?/gi, '')
    .slice(0, 12000);

  return cleaned
    .split('}')
    .map((chunk) => {
      const part = chunk.trim();
      if (!part) return '';
      const [selectors, body] = part.split('{');
      if (!body) return '';
      const scopedSelectors = selectors
        .split(',')
        .map((sel) => sel.trim())
        .filter(Boolean)
        .map((sel) => {
          if (sel.startsWith('#socialsync-canvas')) return sel;
          if (/^(body|html|\*|:root)$/i.test(sel)) return '#socialsync-canvas';
          return `#socialsync-canvas ${sel}`;
        })
        .join(', ');
      return `${scopedSelectors} { ${body.trim()} }`;
    })
    .filter(Boolean)
    .join('\n');
}

module.exports = { sanitizeText, sanitizeUrl, sanitizeScopedCss };
