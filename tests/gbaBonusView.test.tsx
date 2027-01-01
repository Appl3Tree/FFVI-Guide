import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GbaBonusView } from '../src/components/views/GbaBonusView';

const PROTECTED_SPOILER_PATTERNS: readonly RegExp[] = [
  /\bWorld of Ruin\b/i,
  /\bKefka['’]?s Tower\b/i,
  /\bWarring Triad\b/i,
  /\bGogo\b/i,
  /\bUmaro\b/i,
  /\bShadow dies\b/i,
  /\bShadow['’]?s death\b/i,
  /\bkills Shadow\b/i,
  /\bCeles['’]?s? cliff\b/i,
  /\bCid dies\b/i,
  /\bPaladin['’]?s Shield\b/i,
  /\bLightbringer\b/i,
  /\bStatue of the Gods\b/i,
  /\bKaiser Dragon\b/i,
  /\bOmega Weapon\b/i,
  /\bDeathgaze\b/i,
  /\bGeneral Leo\b/i,
  /\bRuined Town\b/i,
  /\breshapes? the world\b/i,
  /\bloses Shadow\b/i,
  /\bShadow was not saved\b/i,
];

describe('GbaBonusView SSR spoiler safety, affinity formatting, and HTML validity', () => {
  it.each([
    'bonus-espers-overview',
    'dragons-den-unlock',
    'boss-sanctum-dragon',
    'soul-shrine-overview',
  ] as const)(
    'renders %s sub-tab cleanly with zero spoiler leaks, zero blank Weak/Absorb labels, zero ##, and zero buttons nested inside labels',
    (anchor) => {
      const html = renderToStaticMarkup(
        <GbaBonusView spoilerSafe sessionUid={null} highlightId={anchor} />,
      );

      const visibleText = html.replace(/<[^>]+>/g, ' ');
      const ariaLabels = [...html.matchAll(/(?:aria-label|title)="([^"]*)"/g)]
        .map((m) => m[1])
        .join(' ');

      for (const re of PROTECTED_SPOILER_PATTERNS) {
        expect(visibleText).not.toMatch(re);
        expect(ariaLabels).not.toMatch(re);
      }

      expect(html).not.toMatch(/Weak:\s*(?:·|<|$)/);
      expect(html).not.toMatch(/Absorb:\s*(?:·|<|$)/);
      expect(html).not.toContain('##');
      expect(html).not.toContain('Glutturn Glutturn');
      expect(html).not.toMatch(/<label\b[^>]*>(?:(?!<\/label>)[\s\S])*?<button\b/i);
    },
  );
});
