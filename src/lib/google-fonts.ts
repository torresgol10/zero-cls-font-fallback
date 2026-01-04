
export interface GoogleFont {
    family: string;
    variants: string[];
    subsets: string[];
    version: string;
    lastModified: string;
    files: Record<string, string>;
    category: string;
    kind: string;
}

// A curated list of popular Google Fonts to avoid needing an API key for the full list
// (List removed in favor of full Capsize metrics list)

export async function fetchGoogleFontUrl(fontFamily: string): Promise<{ url: string, type: 'woff2' | 'ttf' } | null> {
    // Use FontSource API (https://fontsource.org/) which provides consistent metadata and CORS-friendly files via JSDelivr.
    // We specifically render TTF files here because opentype.js (used for parsing metrics) 
    // does not natively support WOFF2 decompression without external plugins.

    const id = fontFamily.toLowerCase().replace(/\s+/g, '-');
    const apiUrl = `https://api.fontsource.org/v1/fonts/${id}`;

    try {
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error("Failed to fetch font metadata");

        const data = await res.json();

        // We need to find a 'normal' style, '400' weight (regular) variant.
        // Structure: variants -> [weight] -> [style] -> [subset] -> url -> ttf

        const weights = Object.keys(data.variants);
        // Prefer '400', otherwise take the first available weight
        const weight = weights.includes('400') ? '400' : weights[0];

        const styles = data.variants[weight];
        // Prefer 'normal' style
        const style = styles.normal ? 'normal' : Object.keys(styles)[0];

        const subsets = styles[style];
        // Prefer 'latin' subset
        const subsetKey = subsets.latin ? 'latin' : Object.keys(subsets)[0];
        const subset = subsets[subsetKey];

        if (!subset || !subset.url) return null;

        // CRITICAL: Prefer TTF for parsing/metrics compatibility with opentype.js
        const ttfUrl = subset.url.ttf;
        const woff2Url = subset.url.woff2;

        const fileUrl = ttfUrl || woff2Url;
        const fileType = ttfUrl ? 'ttf' : 'woff2';

        if (!fileUrl) return null;

        // Fetch the actual file to create a local blob URL
        const fileRes = await fetch(fileUrl);
        if (!fileRes.ok) throw new Error("Failed to fetch font file");

        const blob = await fileRes.blob();
        const blobUrl = URL.createObjectURL(blob);

        return { url: blobUrl, type: fileType as 'woff2' | 'ttf' };

    } catch (err) {
        console.error("FontSource Fetch Error:", err);
        return null;
    }
}
