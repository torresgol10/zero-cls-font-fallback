import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { FontOverrides } from "./Sidebar"
import React, { useEffect } from "react"

interface VisualizerProps {
    overrides: FontOverrides;
    fontUrl: string | null;
    fontData: any | null;
    isFlashMode: boolean;
}

export const Visualizer: React.FC<VisualizerProps> = ({ overrides, fontUrl, isFlashMode }) => {

    // Generate the @font-face styles dynamically
    useEffect(() => {
        if (!fontUrl) return;

        const styleId = 'custom-font-style';
        let styleTag = document.getElementById(styleId) as HTMLStyleElement;
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = styleId;
            document.head.appendChild(styleTag);
        }

        const { sizeAdjust, ascentOverride, descentOverride, lineGapOverride, fallbackFont } = overrides;

        // 1. Custom Font (Raw, no adjustments)
        const customFontFace = `
            @font-face {
                font-family: 'CustomPreview';
                src: url('${fontUrl}');
                /* No overrides here, this is the target we want to match */
            }
        `;

        // 2. Adjusted Fallback (System font WITH adjustments to match Custom)
        const fallbackFontFace = `
            @font-face {
                font-family: 'AdjustedFallback';
                src: local('${fallbackFont}');
                size-adjust: ${sizeAdjust}%;
                ascent-override: ${ascentOverride}%;
                descent-override: ${descentOverride}%;
                line-gap-override: ${lineGapOverride}%;
            }
        `;

        styleTag.textContent = customFontFace + fallbackFontFace;

        return () => {
            // Cleanup if needed
        };
    }, [fontUrl, overrides]);

    // Handle CLS Flash Mode
    // Handle CLS Flash Mode - Simulate Browser Loading (FOUT)
    const [activeFont, setActiveFont] = React.useState<'custom' | 'fallback'>('custom');

    useEffect(() => {
        let timeout: NodeJS.Timeout;

        const runCycle = () => {
            // Step 1: Start with Fallback (Simulate loading start)
            setActiveFont('fallback');

            // Step 2: Swap to Custom after "network delay" (e.g. 800ms)
            timeout = setTimeout(() => {
                setActiveFont('custom');

                // Step 3: Hold the Custom font for a while so user can inspect (e.g. 2000ms), then repeat
                timeout = setTimeout(runCycle, 2000);
            }, 800);
        };

        if (isFlashMode) {
            runCycle();
        } else {
            setActiveFont('custom');
        }

        return () => clearTimeout(timeout);
    }, [isFlashMode]);

    const textSample = "The quick brown fox jumps over the lazy dog. 1234567890. Ill1|";
    const paragraphSample = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

    // Logic: 
    // Fallback View: Should use 'AdjustedFallback'.
    // Custom View: Should use 'CustomPreview' + 'AdjustedFallback' (as chain).

    // Actually, for "Overlap", we want to see:
    // Layer A: Adjusted Fallback (Red)
    // Layer B: Custom Preview (Blue)

    // If they match perfectly, they overlap.

    const getStyle = (isFallback: boolean) => ({
        fontFamily: isFallback ? "'AdjustedFallback', sans-serif" : "'CustomPreview', 'AdjustedFallback', sans-serif",
        fontSize: '64px',
        lineHeight: '1.2',
        whiteSpace: 'nowrap' as const,
        width: '100%',
        overflow: 'hidden',
        letterSpacing: isFallback && overrides.letterSpacing ? `${overrides.letterSpacing}px` : undefined,
        wordSpacing: isFallback && overrides.wordSpacing ? `${overrides.wordSpacing}px` : undefined,
    });

    const getParagraphStyle = (isFallback: boolean) => ({
        fontFamily: isFallback ? "'AdjustedFallback', sans-serif" : "'CustomPreview', 'AdjustedFallback', sans-serif",
        fontSize: '18px',
        lineHeight: '1.6',
        letterSpacing: isFallback && overrides.letterSpacing ? `${overrides.letterSpacing}px` : undefined,
        wordSpacing: isFallback && overrides.wordSpacing ? `${overrides.wordSpacing}px` : undefined,
    });

    return (
        <div className="flex-1 h-screen bg-black flex flex-col p-8 overflow-hidden">
            <div className="mb-6 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-2">Visualizer</h2>
                    <p className="text-neutral-400">Compare and tune your font metrics.</p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Future controls */}
                </div>
            </div>

            <Tabs defaultValue="overlap" className="flex-1 flex flex-col">
                <TabsList className="bg-neutral-900 border border-neutral-800 self-start">
                    <TabsTrigger value="overlap">Overlap (Alignment)</TabsTrigger>
                    <TabsTrigger value="side-by-side">Side-by-Side (Flow)</TabsTrigger>
                </TabsList>

                <TabsContent value="overlap" className="flex-1 mt-4 relative border border-neutral-800 rounded-lg bg-neutral-900/50 p-8 flex flex-col justify-center items-center overflow-hidden">
                    <div className="relative w-full max-w-4xl">
                        {/* Fallback Layer (Red, Background) - Uses AdjustedFallback */}
                        <div style={{ ...getStyle(true), color: isFlashMode ? 'white' : 'rgba(255, 0, 0, 0.4)', position: 'absolute', top: 0, left: 0, userSelect: 'none', pointerEvents: 'none', opacity: (isFlashMode && activeFont === 'custom') ? 0 : 1 }}>
                            {textSample}
                        </div>

                        {/* Custom Layer (Blueish, Foreground) - Uses CustomPreview */}
                        <div style={{ ...getStyle(false), color: isFlashMode ? 'white' : 'rgba(0, 200, 255, 0.9)', opacity: isFlashMode && activeFont === 'fallback' ? 0 : 1, transition: 'opacity 0.1s' }}>
                            {textSample}
                        </div>
                    </div>

                    <div className="mt-20 relative w-full max-w-4xl">
                        <h3 className="text-sm font-mono text-neutral-500 mb-4">Paragraph Flow</h3>
                        <div className="relative">
                            {/* Fallback Layer */}
                            <div style={{ ...getParagraphStyle(true), color: isFlashMode ? 'white' : 'rgba(255, 0, 0, 0.3)', position: 'absolute', top: 0, left: 0, width: '100%', opacity: (isFlashMode && activeFont === 'custom') ? 0 : 1 }}>
                                {paragraphSample}
                            </div>
                            {/* Custom Layer */}
                            <div style={{ ...getParagraphStyle(false), color: isFlashMode ? 'white' : 'rgba(0, 200, 255, 0.8)', position: 'relative', width: '100%', opacity: isFlashMode && activeFont === 'fallback' ? 0 : 1 }}>
                                {paragraphSample}
                            </div>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="side-by-side" className="flex-1 mt-4 border border-neutral-800 rounded-lg bg-neutral-900/50 p-8 grid grid-cols-2 gap-8">
                    <Card className="bg-neutral-900 border-neutral-800 p-6">
                        <h3 className="text-sm text-neutral-400 mb-4 uppercase tracking-wider">Adjusted Fallback ({overrides.fallbackFont})</h3>
                        <p style={{ ...getParagraphStyle(true), color: '#fff' }}>
                            {paragraphSample}
                        </p>
                        <p style={{ ...getParagraphStyle(true), color: '#fff', marginTop: '1rem' }}>
                            ABCDEFGHIJKLMNOPQRSTUVWXYZ <br />
                            abcdefghijklmnopqrstuvwxyz <br />
                            0123456789
                        </p>
                    </Card>
                    <Card className="bg-neutral-900 border-neutral-800 p-6">
                        <h3 className="text-sm text-blue-400 mb-4 uppercase tracking-wider">Custom Font (Original)</h3>
                        <p style={{ ...getParagraphStyle(false), color: '#fff' }}>
                            {paragraphSample}
                        </p>
                        <p style={{ ...getParagraphStyle(false), color: '#fff', marginTop: '1rem' }}>
                            ABCDEFGHIJKLMNOPQRSTUVWXYZ <br />
                            abcdefghijklmnopqrstuvwxyz <br />
                            0123456789
                        </p>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
