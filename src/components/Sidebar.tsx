import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import React, { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { CodeExport } from "./CodeExport"
import { fetchGoogleFontUrl } from "@/lib/google-fonts"
import { AVAILABLE_FONTS } from "@/lib/capsize-metrics"
import { FontSelector } from "./FontSelector"

export interface FontOverrides {
    sizeAdjust: number;
    ascentOverride: number;
    descentOverride: number;
    lineGapOverride: number;
    fallbackFont: string;
    // Spacing (optional manual tweaks, not font-face)
    letterSpacing?: number;
    wordSpacing?: number;
}

interface SidebarProps {
    overrides: FontOverrides;
    onOverrideChange: (key: keyof FontOverrides, value: number | string) => void;
    onFileUpload: (file: File) => void;
    fontName: string;
    isFlashMode: boolean;
    onToggleFlash: (value: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ overrides, onOverrideChange, onFileUpload, fontName, isFlashMode, onToggleFlash }) => {
    const systemFonts = [
        "Arial",
        "Times New Roman"
    ];

    const [isJsonLoading, setIsJsonLoading] = useState(false);


    const handleGoogleFontSelect = async (fontFamily: string) => {
        setIsJsonLoading(true);
        try {
            const fontData = await fetchGoogleFontUrl(fontFamily);
            if (fontData) {
                const { url, type } = fontData;
                const response = await fetch(url);
                const blob = await response.blob();
                const mimeType = type === 'woff2' ? 'font/woff2' : 'font/ttf';
                const fileName = `${fontFamily}.${type}`;
                const file = new File([blob], fileName, { type: mimeType });
                onFileUpload(file);
            }
        } catch (error) {
            console.error(error);
            alert("Failed to load Google Font");
        } finally {
            setIsJsonLoading(false);
        }
    }

    return (
        <aside className="w-80 h-screen bg-neutral-900 border-r border-neutral-800 p-6 flex flex-col gap-8 overflow-y-auto text-neutral-200">
            <div>
                <h1 className="text-xl font-bold mb-1 text-white">Font Fallback</h1>
                <p className="text-xs text-neutral-500">Perfect CLS Optimization</p>
            </div>

            <div className="space-y-4 pt-2">
                <Label>Select Font</Label>
                <FontSelector
                    fonts={AVAILABLE_FONTS}
                    onSelect={handleGoogleFontSelect}
                    isLoading={isJsonLoading}
                    selectedFont={fontName}
                />
                {isJsonLoading && <p className="text-xs text-neutral-500 text-center animate-pulse">Loading Font...</p>}
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <Label>System Fallback Font</Label>
                    <Select value={overrides.fallbackFont} onValueChange={(v) => onOverrideChange('fallbackFont', v)}>
                        <SelectTrigger className="w-full bg-neutral-800 border-neutral-700">
                            <SelectValue placeholder="Select font" />
                        </SelectTrigger>
                        <SelectContent className="bg-neutral-800 border-neutral-700 text-neutral-200">
                            {systemFonts.map(f => (
                                <SelectItem key={f} value={f}>{f}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>


            </div>

            <div className="space-y-6">
                <OverrideControl
                    label="Size Adjust"
                    value={overrides.sizeAdjust}
                    onChange={(v: number) => onOverrideChange('sizeAdjust', v)}
                    range={[80, 120]}
                    step={0.01}
                    suffix="%"
                />
                <OverrideControl
                    label="Ascent Override"
                    value={overrides.ascentOverride}
                    onChange={(v: number) => onOverrideChange('ascentOverride', v)}
                    range={[50, 150]}
                    step={0.01}
                    suffix="%"
                />
                <OverrideControl
                    label="Descent Override"
                    value={overrides.descentOverride}
                    onChange={(v: number) => onOverrideChange('descentOverride', v)}
                    range={[-50, 50]}
                    step={0.01}
                    suffix="%"
                />
                <OverrideControl
                    label="Line Gap Override"
                    value={overrides.lineGapOverride}
                    onChange={(v: number) => onOverrideChange('lineGapOverride', v)}
                    range={[0, 50]}
                    step={0.01}
                    suffix="%"
                />

                <div className="pt-4 border-t border-neutral-800 space-y-6">
                    <Label className="uppercase text-xs text-neutral-500 tracking-wider font-bold">Manual Tweaks (CSS)</Label>
                    <OverrideControl
                        label="Letter Spacing"
                        value={overrides.letterSpacing || 0}
                        onChange={(v: number) => onOverrideChange('letterSpacing', v)}
                        range={[-2, 2]}
                        step={0.01}
                        suffix="px"
                    />
                    <OverrideControl
                        label="Word Spacing"
                        value={overrides.wordSpacing || 0}
                        onChange={(v: number) => onOverrideChange('wordSpacing', v)}
                        range={[-5, 5]}
                        step={0.1}
                        suffix="px"
                    />
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
                <Label>CLS Flash Test</Label>
                <Switch checked={isFlashMode} onCheckedChange={onToggleFlash} />
            </div>

            <div className="mt-auto pt-4">
                <CodeExport overrides={overrides} fontName={fontName} />
            </div>
        </aside>
    )
}

const OverrideControl = ({ label, value, onChange, range, step, suffix }: any) => (
    <div className="space-y-3">
        <div className="flex justify-between items-center">
            <Label className="text-xs uppercase tracking-wider text-neutral-400">{label}</Label>
            <div className="flex items-center gap-1 w-20">
                <Input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    className="h-6 text-right text-xs bg-neutral-800 border-neutral-700 p-1"
                    step={step}
                />
                <span className="text-xs text-neutral-500">{suffix}</span>
            </div>
        </div>
        <Slider
            value={[value]}
            min={range[0]}
            max={range[1]}
            step={step}
            onValueChange={(vals) => onChange(vals[0])}
            className="cursor-pointer"
        />
    </div>
)
