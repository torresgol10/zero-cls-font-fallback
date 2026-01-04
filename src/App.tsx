import { useState, useCallback, useEffect } from 'react'
import { Sidebar, FontOverrides } from './components/Sidebar'
import { Visualizer } from './components/Visualizer'
import { parseFont, ParsedFontMetrics } from './lib/font-parser'
import { calculatePerfectOverrides } from './lib/font-matcher'
import { getGoogleFontMetrics } from './lib/capsize-metrics'

function App() {
  const [overrides, setOverrides] = useState<FontOverrides>({
    sizeAdjust: 100,
    ascentOverride: 100,
    descentOverride: 0,
    lineGapOverride: 0,
    fallbackFont: 'Arial',
    letterSpacing: 0,
    wordSpacing: 0
  })

  const [fontUrl, setFontUrl] = useState<string | null>(null);
  const [fontName, setFontName] = useState<string>("");
  // Store the parsed metrics to re-use when fallback changes
  const [fontMetrics, setFontMetrics] = useState<ParsedFontMetrics | null>(null);
  const [isFlashMode, setIsFlashMode] = useState(false);

  // We no longer need activeFontFace for measurement because we parse the file directly! The Visualizer handles rendering.

  const handleOverrideChange = (key: keyof FontOverrides, value: number | string) => {
    setOverrides(prev => ({ ...prev, [key]: value }))
  }

  // Re-run matching logic whenever fallback font changes
  useEffect(() => {
    if (fontMetrics && overrides.fallbackFont) {
      // Now only takes 2 arguments, strategy is baked in (Width/Next.js mode)
      const perfect = calculatePerfectOverrides(overrides.fallbackFont, fontMetrics);
      setOverrides(prev => ({
        ...prev,
        ...perfect,
        // Auto-calculated spacing overrides manual
        wordSpacing: 0
      }));
    }
  }, [overrides.fallbackFont, fontMetrics]);

  // ... existing imports

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      const url = URL.createObjectURL(file);
      setFontUrl(url);

      // 1. Try to get authoritative metrics from Capsize (for Google Fonts)
      const potentialFontName = file.name.substring(0, file.name.lastIndexOf('.'));
      let metrics = getGoogleFontMetrics(potentialFontName);

      if (metrics) {
        console.log(`Using Capsize metrics for ${metrics.familyName}`);
      } else {
        // 2. Fallback to parsing the font file directly
        console.log(`Parsing font file: ${file.name}`);
        metrics = await parseFont(file);
      }

      setFontName(metrics.familyName);
      setFontMetrics(metrics); // Save for later

      // Calculate perfect overrides against the current fallback immediately
      const perfect = calculatePerfectOverrides(overrides.fallbackFont, metrics);

      setOverrides(prev => ({
        ...prev,
        ...perfect,
        wordSpacing: 0
      }));

    } catch (err) {
      console.error("Failed to parse font", err);
      alert("Failed to parse font file.");
    }
  }, [overrides.fallbackFont]);

  return (
    <div className="flex w-full h-screen bg-black text-white overflow-hidden font-sans">
      <Sidebar
        overrides={overrides}
        onOverrideChange={handleOverrideChange}
        onFileUpload={handleFileUpload}
        fontName={fontName}
        isFlashMode={isFlashMode}
        onToggleFlash={setIsFlashMode}
      />
      <Visualizer
        overrides={overrides}
        fontUrl={fontUrl}
        fontData={null}
        isFlashMode={isFlashMode}
      />
    </div>
  )
}

export default App
