import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { FontOverrides } from "./Sidebar"
import { CopyIcon, CheckIcon } from "lucide-react"
import { useState } from "react"

interface CodeExportProps {
    overrides: FontOverrides;
    fontName: string;
}

export function CodeExport({ overrides, fontName }: CodeExportProps) {
    const safeFontName = fontName.replace(/\s+/g, '') || 'CustomFont';

    // 1. Standard CSS
    // 1. Standard CSS - Fallback Font Generation
    const cssCode = `/* 
  Add this to your CSS. 
  It defines a "Fallback" font that matches the metrics of your main font (${safeFontName}).
  Use this as the fallback in your font-family stack.
*/

@font-face {
  font-family: '${safeFontName}-Fallback';
  src: local('${overrides.fallbackFont}');
  size-adjust: ${overrides.sizeAdjust}%;
  ascent-override: ${overrides.ascentOverride}%;
  descent-override: ${overrides.descentOverride}%;
  line-gap-override: ${overrides.lineGapOverride}%;
}

@font-face {
  font-family: '${safeFontName}';
  src: url('/path/to/font.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  /* Ensure the fallback is used while loading */
  font-display: swap; 
}

/* 
  OPTIONAL: Spacing Adjustments 
  If you used the 'Letter Spacing' or 'Word Spacing' sliders, apply this class to your body or text container.
  Note: This applies to BOTH fonts, so use carefully.
*/
${(overrides.letterSpacing || overrides.wordSpacing) ? `
.font-optimized {
  ${overrides.letterSpacing ? `letter-spacing: ${overrides.letterSpacing}px;` : ''}
  ${overrides.wordSpacing ? `word-spacing: ${overrides.wordSpacing}px;` : ''}
}
` : ''}`;

    // 2. Tailwind Config
    const tailwindCode = `// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        // Use the generated fallback as the secondary font
        sans: ['"${safeFontName}"', '${safeFontName}-Fallback', 'sans-serif'],
      },
    },
  },
}`;

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full bg-white text-black hover:bg-neutral-200">
                    Generate Code
                </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-900 border-neutral-800 text-white max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Export Configuration</DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="css" className="mt-4">
                    <TabsList className="bg-neutral-800 border-neutral-700">
                        <TabsTrigger value="css">CSS</TabsTrigger>
                        <TabsTrigger value="tailwind">Tailwind</TabsTrigger>
                    </TabsList>

                    <div className="mt-4">
                        <CodeBlock code={cssCode} label="css" />
                        <CodeBlock code={tailwindCode} label="tailwind" />
                    </div>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}

function CodeBlock({ code, label }: { code: string, label: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <TabsContent value={label} className="relative">
            <div className="rounded-md bg-neutral-950 border border-neutral-800 p-4 font-mono text-sm overflow-auto max-h-[60vh] relative group">
                <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 h-8 w-8 text-neutral-400 hover:text-white hover:bg-neutral-800"
                    onClick={handleCopy}
                >
                    {copied ? <CheckIcon className="h-4 w-4 text-green-500" /> : <CopyIcon className="h-4 w-4" />}
                </Button>
                <pre>{code}</pre>
            </div>
        </TabsContent>
    )
}
