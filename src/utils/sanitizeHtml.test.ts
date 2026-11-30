import { describe, expect, it } from 'vitest';
import { sanitizeHtml } from './sanitizeHtml';

describe('sanitizeHtml', () => {
  it('preserves allowed rich-text formatting', () => {
    const result = sanitizeHtml('<h2>Casa</h2><p><strong>Amplia</strong> y <em>luminosa</em>.</p><ul><li>Patio</li></ul>');

    expect(result).toContain('<h2>Casa</h2>');
    expect(result).toContain('<strong>Amplia</strong>');
    expect(result).toContain('<em>luminosa</em>');
    expect(result).toContain('<li>Patio</li>');
  });

  it('removes scripts, event handlers, dangerous URLs and embedded content', () => {
    const result = sanitizeHtml(
      '<p onclick="alert(1)">Texto</p>' +
      '<script>alert(2)</script>' +
      '<a href="javascript:alert(3)">enlace</a>' +
      '<iframe src="https://attacker.example"></iframe>' +
      '<img src="https://attacker.example/tracker.gif">'
    );

    expect(result).toContain('<p>Texto</p>');
    expect(result).not.toMatch(/script|onclick|javascript:|iframe|img/i);
  });
});
