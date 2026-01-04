import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface FontSelectorProps {
    fonts: string[];
    onSelect: (font: string) => void;
    isLoading?: boolean;
    selectedFont?: string;
}

export const FontSelector: React.FC<FontSelectorProps> = ({ fonts, onSelect, isLoading, selectedFont }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Filter and limit fonts for performance
    const filteredFonts = useMemo(() => {
        const lowerSearch = search.toLowerCase();
        return fonts
            .filter(font => font.toLowerCase().includes(lowerSearch))
            .slice(0, 50); // ONLY render top 50 matches for speed
    }, [fonts, search]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (font: string) => {
        onSelect(font);
        setIsOpen(false);
        setSearch(''); // Optional: clear search on select
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <Button
                variant="outline"
                role="combobox"
                aria-expanded={isOpen}
                className="w-full justify-between bg-neutral-800 border-neutral-700 text-neutral-200 hover:bg-neutral-700 hover:text-white"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isLoading ? "Loading..." : (selectedFont || "Select Google Font")}
                {/* Fallback to text if Lucide not strictly installed or setup */}
                <span className="ml-2 opacity-50">▼</span>
            </Button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-neutral-900 border border-neutral-700 rounded-md shadow-lg">
                    <div className="p-2 border-b border-neutral-700">
                        <Input
                            placeholder="Search font..."
                            className="h-8 bg-neutral-800 border-neutral-600 text-white text-xs"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1">
                        {filteredFonts.length === 0 ? (
                            <div className="py-2 text-center text-xs text-neutral-500">
                                No font found.
                            </div>
                        ) : (
                            filteredFonts.map((font) => (
                                <div
                                    key={font}
                                    className="px-2 py-1.5 text-sm text-neutral-300 hover:bg-neutral-800 hover:text-white rounded-sm cursor-pointer transition-colors"
                                    onClick={() => handleSelect(font)}
                                >
                                    {font}
                                </div>
                            ))
                        )}
                        {/* Hint for more results */}
                        {fonts.length > 50 && filteredFonts.length === 50 && (
                            <div className="px-2 py-1 text-xs text-neutral-500 border-t border-neutral-800 mt-1 pt-1 opacity-50">
                                Maintain typing to see more...
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
