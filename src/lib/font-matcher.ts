import { ParsedFontMetrics } from './font-parser';

// Import Capsize metrics for common fallback fonts
import { getCapsizeMetrics } from './capsize-metrics';

// Import local defaults just in case (optional, but let's keep it clean)
// actually we can rely on getCapsizeMetrics entirely if we assume 'Arial' is present.

export interface Overrides {
    sizeAdjust: number;
    ascentOverride: number;
    descentOverride: number;
    lineGapOverride: number;
    letterSpacing?: number;
}

// =============================================================================
// NEXT.JS FORMULA (exact replication)
// Source: https://github.com/vercel/next.js/blob/canary/packages/next/src/server/font-utils.ts
// =============================================================================
export function calculatePerfectOverrides(
    fallbackFontName: string,
    customFont: ParsedFontMetrics
): Overrides {
    // console.log('Custom Font Metrics:', customFont);

    // 1. Get fallback font metrics from Capsize (Dynamic Lookup)
    // We treat the fallback font just like a Google/Capsize font
    let fallback = getCapsizeMetrics(fallbackFontName);

    if (!fallback) {
        console.warn(`No Capsize metrics for "${fallbackFontName}". Attempting Arial default.`);
        fallback = getCapsizeMetrics('Arial');
    }

    if (!fallback) {
        // Absolute safety fallback (shouldn't happen if dependencies are correct)
        console.warn('CRITICAL: Could not find any fallback metrics. Using hardcoded approximate defaults.');
        fallback = {
            unitsPerEm: 2048,
            ascent: 1901,
            descent: 487,
            lineGap: 67,
            xWidthAvg: 904, // approximate
            familyName: 'Arial Fallback'
        };
    }

    // 2. Normalize widths to em units
    const customWidthNorm = customFont.xWidthAvg / customFont.unitsPerEm;
    const fallbackWidthNorm = fallback.xWidthAvg / fallback.unitsPerEm;

    // 3. Calculate size-adjust (Next.js formula)
    // "let sizeAdjust = xWidthAvg ? mainFontAvgWidth / fallbackFontAvgWidth : 1"
    const sizeAdjust = customWidthNorm / fallbackWidthNorm;

    // 4. Calculate vertical overrides (Next.js formula)
    // "ascent = formatOverrideValue(ascent / (unitsPerEm * sizeAdjust))"
    const ascentOverride = customFont.ascent / (customFont.unitsPerEm * sizeAdjust);
    const descentOverride = customFont.descent / (customFont.unitsPerEm * sizeAdjust);
    const lineGapOverride = customFont.lineGap / (customFont.unitsPerEm * sizeAdjust);

    // 5. Letter Spacing Heuristic
    // Experimental: If the source font is significantly wider/narrower than the fallback,
    // 'size-adjust' fixes the average, but the "rhythm" might be off.
    // We apply a very subtle letter-spacing shift based on the raw width difference delta.
    // Factor 100 is empirical to translate 'em' diff to 'px' at normal reading sizes.
    // We reverse it: if custom is wider, we might need slightly looser spacing if size-adjust over-compressed it.
    let calculatedLetterSpacing = (customWidthNorm - fallbackWidthNorm) * -0.1;

    // Cap it to prevent huge shifts
    if (calculatedLetterSpacing > 0.5) calculatedLetterSpacing = 0.5;
    if (calculatedLetterSpacing < -0.5) calculatedLetterSpacing = -0.5;

    return {
        sizeAdjust: sizeAdjust * 100,
        ascentOverride: ascentOverride * 100,
        descentOverride: descentOverride * 100,
        lineGapOverride: lineGapOverride * 100,
        letterSpacing: parseFloat(calculatedLetterSpacing.toFixed(3))
    };
}
