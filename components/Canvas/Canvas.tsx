import React, { useRef } from 'react';
// Styles
import styles from './Canvas.module.css';
// Components
import Pixel from '../Pixel/Pixel';
import { mirrorIndexes } from '@/lib/pixels';
// Types
import type { Symmetry } from '@/lib/pixels';
import type { Tool } from '../Create/tools';
type Cell = { x: number; y: number };
type CanvasProps = {
    pixels: string[];
    /** Pixels per side. */
    size: number;
    tool: Tool;
    symmetry: Symmetry;
    /** A pencil or eraser stroke: start, any number of paints, end. */
    onStrokeStart: () => void;
    onPaint: (indexes: number[]) => void;
    onStrokeEnd: () => void;
    /** The fill tool was used on this cell. */
    onFill: (index: number) => void;
    /** The color picker was used on this cell. */
    onPick: (index: number) => void;
};

/** Every cell on the straight line from `from` to `to`, so a fast stroke leaves no gaps. */
function lineBetween(from: Cell, to: Cell): Cell[] {
    const cells: Cell[] = [];
    const dx = Math.abs(to.x - from.x);
    const dy = -Math.abs(to.y - from.y);
    const stepX = from.x < to.x ? 1 : -1;
    const stepY = from.y < to.y ? 1 : -1;
    let { x, y } = from;
    let error = dx + dy;
    for (;;) {
        cells.push({ x, y });
        if (x === to.x && y === to.y) return cells;
        const doubled = 2 * error;
        if (doubled >= dy) {
            error += dy;
            x += stepX;
        }
        if (doubled <= dx) {
            error += dx;
            y += stepY;
        }
    }
}

// The drawing surface. Mouse, touch and pen all arrive as pointer events on the
// canvas itself, and the cell is worked out from the pointer position.
const Canvas = ({ pixels, size, tool, symmetry, onStrokeStart, onPaint, onStrokeEnd, onFill, onPick }: CanvasProps) => {
    const isDrawing = useRef(false);
    const lastCell = useRef<Cell | null>(null);

    const cellAt = (event: React.PointerEvent<HTMLDivElement>): Cell | null => {
        const canvas = event.currentTarget;
        const box = canvas.getBoundingClientRect();
        // clientLeft/clientTop skip any border, clientWidth/clientHeight are the drawable area.
        const x = Math.floor(((event.clientX - box.left - canvas.clientLeft) / canvas.clientWidth) * size);
        const y = Math.floor(((event.clientY - box.top - canvas.clientTop) / canvas.clientHeight) * size);
        return x >= 0 && x < size && y >= 0 && y < size ? { x, y } : null;
    };

    /** Paints the cells and, with symmetry on, their mirror images. */
    const paint = (cells: Cell[]) => {
        onPaint(cells.flatMap((cell) => mirrorIndexes(cell.y * size + cell.x, size, symmetry)));
    };

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const cell = cellAt(event);
        if (!cell) return;
        const index = cell.y * size + cell.x;
        if (tool === 'fill') return onFill(index);
        if (tool === 'picker') return onPick(index);
        // Keep receiving this pointer's moves even when it leaves the canvas.
        try {
            event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
            // The pointer is already gone (a very short tap); the cell below is still painted.
        }
        isDrawing.current = true;
        lastCell.current = cell;
        onStrokeStart();
        paint([cell]);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!isDrawing.current) return;
        const cell = cellAt(event);
        if (!cell) {
            // Outside the canvas: the stroke pauses and starts fresh where it comes back in.
            lastCell.current = null;
            return;
        }
        paint(lineBetween(lastCell.current ?? cell, cell));
        lastCell.current = cell;
    };

    const stopDrawing = () => {
        if (!isDrawing.current) return;
        isDrawing.current = false;
        lastCell.current = null;
        onStrokeEnd();
    };

    const guides = [
        styles.canvas,
        symmetry === 'vertical' || symmetry === 'both' ? styles.guideVertical : '',
        symmetry === 'horizontal' || symmetry === 'both' ? styles.guideHorizontal : '',
    ].join(' ');

    return (
        <div
            className={guides}
            style={{ gridTemplateColumns: `repeat(${size}, 1fr)`, gridTemplateRows: `repeat(${size}, 1fr)` }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            role="img"
            aria-label="Drawing canvas"
            data-tool={tool}
        >
            {pixels.map((pixel, index) => (
                <Pixel key={index} color={pixel} />
            ))}
        </div>
    );
};

export default Canvas;
