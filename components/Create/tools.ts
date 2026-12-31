import type { IconName } from '../PixelIcon/icons';
import type { Symmetry } from '@/lib/pixels';

export type Tool = 'pencil' | 'eraser' | 'fill' | 'picker';

/** The drawing tools, in toolbar order. `key` is the keyboard shortcut. */
export const TOOLS: { id: Tool; label: string; icon: IconName; key: string }[] = [
    { id: 'pencil', label: 'Pencil', icon: 'pencil', key: 'B' },
    { id: 'eraser', label: 'Eraser', icon: 'eraser', key: 'E' },
    { id: 'fill', label: 'Fill', icon: 'fill', key: 'G' },
    { id: 'picker', label: 'Pick a color from the canvas', icon: 'picker', key: 'I' },
];

export const SYMMETRIES: { id: Symmetry; label: string; icon: IconName }[] = [
    { id: 'none', label: 'No mirror', icon: 'mirrorNone' },
    { id: 'vertical', label: 'Mirror left and right', icon: 'mirrorVertical' },
    { id: 'horizontal', label: 'Mirror top and bottom', icon: 'mirrorHorizontal' },
    { id: 'both', label: 'Mirror both ways', icon: 'mirrorBoth' },
];
