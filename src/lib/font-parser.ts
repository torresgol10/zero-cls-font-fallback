import opentype from 'opentype.js';

export interface ParsedFontMetrics {
    unitsPerEm: number;
    ascent: number;
    descent: number;
    lineGap: number;
    xWidthAvg: number;
    familyName: string;
}

// Character frequencies for weighted average calculation
// Based on standard English text frequencies
// This allows us to replicate Capsize's xWidthAvg calculation for custom fonts
const CHAR_FREQUENCIES: Record<string, number> = {
    'e': 0.12702, 't': 0.09056, 'a': 0.08167, 'o': 0.07507,
    'i': 0.06966, 'n': 0.06749, 's': 0.06327, 'h': 0.06094,
    'r': 0.05987, 'd': 0.04253, 'l': 0.04025, 'c': 0.02782,
    'u': 0.02758, 'm': 0.02406, 'w': 0.02360, 'f': 0.02228,
    'g': 0.02015, 'y': 0.01974, 'p': 0.01929, 'b': 0.01492,
    'v': 0.00978, 'k': 0.00772, 'j': 0.00153, 'x': 0.00150,
    'q': 0.00095, 'z': 0.00074, ' ': 0.13000 // Space frequency is significant!
};

export async function parseFont(file: File): Promise<ParsedFontMetrics> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const buffer = e.target?.result as ArrayBuffer;
            try {
                const font = opentype.parse(buffer);

                const unitsPerEm = font.unitsPerEm;
                const ascent = font.ascender;
                const descent = Math.abs(font.descender);

                const os2 = font.tables.os2;
                const hhea = font.tables.hhea;
                const lineGap = os2?.sTypoLineGap ?? hhea?.lineGap ?? 0;

                // Implement Weighted Average Width (Capsize-style)
                let totalWeightedWidth = 0;
                let totalFrequency = 0;

                // 1. Calculate for a-z (primary subset)
                const alphabet = "abcdefghijklmnopqrstuvwxyz";
                const glyphs = font.stringToGlyphs(alphabet);

                // Create a map for quick frequency lookup
                const glyphWidths: Record<string, number> = {};
                for (let i = 0; i < alphabet.length; i++) {
                    const char = alphabet[i];
                    const glyph = glyphs[i];
                    glyphWidths[char] = glyph.advanceWidth || 0;
                }

                // Add space width if available
                const spaceGlyph = font.charToGlyph(' ');
                if (spaceGlyph) {
                    glyphWidths[' '] = spaceGlyph.advanceWidth || (unitsPerEm / 3); // Fallback for space
                }

                // Calculate weighted average
                Object.keys(CHAR_FREQUENCIES).forEach(char => {
                    if (glyphWidths[char] !== undefined) {
                        totalWeightedWidth += glyphWidths[char] * CHAR_FREQUENCIES[char];
                        totalFrequency += CHAR_FREQUENCIES[char];
                    }
                });

                // Normalize result
                let xWidthAvg = totalWeightedWidth / totalFrequency;

                // Fallback to simple average if calculation fails drastically (should not happen for normal fonts)
                if (isNaN(xWidthAvg) || xWidthAvg === 0) {
                    const totalWidth = glyphs.reduce((acc, g) => acc + (g.advanceWidth || 0), 0);
                    xWidthAvg = totalWidth / glyphs.length;
                }

                console.log('Parsed Font Metrics (Weighted):', {
                    familyName: font.names.fontFamily?.en,
                    unitsPerEm,
                    ascent,
                    descent,
                    lineGap,
                    xWidthAvg: Math.round(xWidthAvg), // Round to match integer-based metrics
                    simpleAvg: glyphs.reduce((acc, g) => acc + (g.advanceWidth || 0), 0) / glyphs.length
                });

                resolve({
                    unitsPerEm,
                    ascent,
                    descent,
                    lineGap,
                    xWidthAvg: Math.round(xWidthAvg),
                    familyName: font.names.fontFamily?.en || 'Custom Font',
                });
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = (err) => reject(err);
        reader.readAsArrayBuffer(file);
    });
}
