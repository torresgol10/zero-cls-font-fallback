import { entireMetricsCollection } from '@capsizecss/metrics/entireMetricsCollection';
import { ParsedFontMetrics } from './font-parser';

// Helper to convert "Open Sans" -> "openSans" (camelCase)
function toCamelCase(str: string): string {
    return str
        .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
            index === 0 ? word.toLowerCase() : word.toUpperCase()
        )
        .replace(/\s+/g, '');
}

export function getCapsizeMetrics(fontFamily: string): ParsedFontMetrics | null {
    // 1. Try direct match
    // 2. Try camelCase match (Capsize uses camelCase keys like 'openSans' for 'Open Sans')
    const key = toCamelCase(fontFamily);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = entireMetricsCollection as any;

    let metrics = collection[key] || collection[fontFamily];

    // Some fonts might be keyed differently, try case-insensitive search if direct lookup fails
    if (!metrics) {
        const lowerKey = key.toLowerCase();
        const foundKey = Object.keys(collection).find(k => k.toLowerCase() === lowerKey);
        if (foundKey) {
            metrics = collection[foundKey];
        }
    }

    if (!metrics) {
        console.warn(`Capsize metrics not found for font: ${fontFamily} (key: ${key})`);
        return null;
    }

    // Default to 'regular' or the first available variant (usually 400)
    // Capsize structure: { regular: { ... }, 700: { ... } }
    // Default to 'regular' or the first available variant (usually 400)
    // Capsize structure might be { variants: { regular: ... } } or { regular: ... }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const variants = (metrics as any).variants || metrics;

    const variantMetrics = variants.regular || variants['400'] || Object.values(variants)[0];

    if (!variantMetrics) {
        console.warn(`No valid variants found for font: ${fontFamily}`);
        return null;
    }

    return {
        familyName: fontFamily,
        unitsPerEm: variantMetrics.unitsPerEm,
        ascent: variantMetrics.ascent,
        descent: Math.abs(variantMetrics.descent), // Parsed metrics usually expect positive descent
        lineGap: variantMetrics.lineGap,
        xWidthAvg: variantMetrics.xWidthAvg,
    };
}

export const getGoogleFontMetrics = getCapsizeMetrics;

// Generate list of all available fonts from the metrics collection
// We use a Set to ensure uniqueness just in case, though keys should be unique.
export const AVAILABLE_FONTS = Object.keys(entireMetricsCollection)
    .map(key => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fontData = (entireMetricsCollection as any)[key];
        // Some structure might differ, safely grab familyName
        // If it's inside variants, we grab from the first variant
        const variants = fontData.variants || fontData;
        const firstVariant = variants.regular || variants['400'] || Object.values(variants)[0];

        return firstVariant?.familyName || key;
    })
    .sort((a, b) => a.localeCompare(b));
