import { useState } from 'react';
// Styles
import styles from './Palette.module.css';
// Components
import ColorButton from '../ColorButton/ColorButton';
import { PALETTES, loadPaletteId, savePaletteId } from '@/lib/palettes';
// Types
type PaletteProps = {
    /** The color the pencil and the fill use, `#rrggbb`. */
    color: string;
    onColor: (color: string) => void;
};

// The swatches. Changing the palette only changes what is offered here:
// the drawing and the current color stay as they are.
const Palette = ({ color, onColor }: PaletteProps) => {
    // States
    // Only ever rendered in the browser (see Create), so storage can be read right away.
    const [paletteId, setPaletteId] = useState<string>(() => loadPaletteId());
    const palette = PALETTES.find((item) => item.id === paletteId) ?? PALETTES[0];
    // Handlers
    const handlePalette = (id: string) => {
        setPaletteId(id);
        savePaletteId(id);
    };

    return (
        <div className={styles.palette}>
            <div className={styles.header}>
                <label htmlFor="palette" className="eyebrow">
                    Colors
                </label>
                <select
                    id="palette"
                    value={palette.id}
                    onChange={(e) => handlePalette(e.target.value)}
                    className={styles.select}
                    title="Choose a palette"
                >
                    {PALETTES.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
            </div>
            <div className={styles.colors} role="group" aria-label={`${palette.name} palette`}>
                {palette.colors.map((swatch) => (
                    <ColorButton key={swatch} color={swatch} selected={swatch === color} onClick={() => onColor(swatch)} />
                ))}
            </div>
            <label className={styles.custom}>
                {/* Shows the current color, whether it came from a swatch, the picker or this input. */}
                <input
                    type="color"
                    value={color}
                    onChange={(e) => onColor(e.target.value.toLowerCase())}
                    className={styles.custom__input}
                />
                <span>
                    Custom color <span className={styles.custom__value}>{color}</span>
                </span>
            </label>
        </div>
    );
};

export default Palette;
