import { toRuns } from '@/lib/pixels';
// Types
type PixelArtProps = {
    /** One `#rrggbb` color per pixel, row by row. */
    colors: string[];
    /** Pixels per side. */
    size: number;
    label: string;
    className?: string;
};

// Draws pixel data as a crisp SVG at any size. Used before an artwork is posted;
// posted artworks are shown as PNGs from /gallery/<id>/image.png.
const PixelArt = ({ colors, size, label, className }: PixelArtProps) => {
    return (
        <svg
            viewBox={`0 0 ${size} ${size}`}
            shapeRendering="crispEdges"
            role="img"
            aria-label={label}
            className={className}
        >
            {toRuns(colors, size).map((run) => (
                <rect key={`${run.x}-${run.y}`} x={run.x} y={run.y} width={run.width} height={1} fill={run.color} />
            ))}
        </svg>
    );
};

export default PixelArt;
