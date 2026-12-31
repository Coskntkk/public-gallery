import { ICONS } from './icons';
import type { IconName } from './icons';
// Types
type PixelIconProps = {
    name: IconName;
    /** Width and height in CSS pixels. Multiples of 12 keep every pixel square. */
    size?: number;
    /** Mirror left to right: turns "undo" into "redo", "previous" into "next". */
    flip?: boolean;
    className?: string;
};

// A decorative icon in the current text color. Give the control around it a label.
const PixelIcon = ({ name, size = 24, flip = false, className }: PixelIconProps) => {
    const rects: React.ReactNode[] = [];
    ICONS[name].forEach((row, y) => {
        // One rectangle per horizontal run of filled pixels.
        for (let x = 0; x < row.length; x++) {
            if (row[x] !== '#') continue;
            let end = x;
            while (end + 1 < row.length && row[end + 1] === '#') end++;
            rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x + 1} height={1} />);
            x = end;
        }
    });
    return (
        <svg
            viewBox="0 0 12 12"
            width={size}
            height={size}
            fill="currentColor"
            shapeRendering="crispEdges"
            aria-hidden="true"
            className={className}
            style={flip ? { transform: 'scaleX(-1)' } : undefined}
        >
            {rects}
        </svg>
    );
};

export default PixelIcon;
