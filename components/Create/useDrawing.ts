import { useReducer } from 'react';

// The drawing and its undo history.
//
// A step is whatever the user thinks of as one action: a whole pencil stroke
// (pointer down to pointer up), one fill, one clear. Undo and redo move between
// steps, never between the single cells of a stroke.

const HISTORY_LIMIT = 100;

type State = {
    pixels: string[];
    /** Earlier drawings, oldest first. */
    past: string[][];
    /** Drawings that were undone, next redo last. */
    future: string[][];
    /** The drawing as it was when the stroke in progress began; null between strokes. */
    strokeStart: string[] | null;
};

type Action =
    | { type: 'strokeStart' }
    | { type: 'paint'; indexes: number[]; color: string }
    | { type: 'strokeEnd' }
    /** A whole new drawing as one step: fill, clear. */
    | { type: 'replace'; pixels: string[] }
    | { type: 'undo' }
    | { type: 'redo' }
    /** A fresh start: new drawing, empty history. */
    | { type: 'reset'; pixels: string[] };

function remember(past: string[][], pixels: string[]): string[][] {
    return [...past, pixels].slice(-HISTORY_LIMIT);
}

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'strokeStart':
            return state.strokeStart ? state : { ...state, strokeStart: state.pixels };
        case 'paint': {
            let pixels = state.pixels;
            for (const index of action.indexes) {
                if (pixels[index] !== action.color) {
                    if (pixels === state.pixels) pixels = [...state.pixels];
                    pixels[index] = action.color;
                }
            }
            return pixels === state.pixels ? state : { ...state, pixels };
        }
        case 'strokeEnd': {
            const before = state.strokeStart;
            if (!before) return state;
            // A stroke that changed nothing (painting a color over itself) is not a step.
            if (before === state.pixels) return { ...state, strokeStart: null };
            return { ...state, strokeStart: null, past: remember(state.past, before), future: [] };
        }
        case 'replace':
            if (action.pixels === state.pixels || state.strokeStart) return state;
            return { ...state, pixels: action.pixels, past: remember(state.past, state.pixels), future: [] };
        case 'undo': {
            if (state.strokeStart || state.past.length === 0) return state;
            const previous = state.past[state.past.length - 1];
            return { ...state, pixels: previous, past: state.past.slice(0, -1), future: [...state.future, state.pixels] };
        }
        case 'redo': {
            if (state.strokeStart || state.future.length === 0) return state;
            const next = state.future[state.future.length - 1];
            return { ...state, pixels: next, past: remember(state.past, state.pixels), future: state.future.slice(0, -1) };
        }
        case 'reset':
            return { pixels: action.pixels, past: [], future: [], strokeStart: null };
    }
}

export function useDrawing(initialPixels: () => string[]) {
    const [state, dispatch] = useReducer(reducer, undefined, () => ({
        pixels: initialPixels(),
        past: [],
        future: [],
        strokeStart: null,
    }));
    return {
        pixels: state.pixels,
        canUndo: state.past.length > 0,
        canRedo: state.future.length > 0,
        dispatch,
    };
}

export type DrawingDispatch = React.Dispatch<Action>;
