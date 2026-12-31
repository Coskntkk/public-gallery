'use client';

import React, { useEffect, useState } from 'react';
// Styles
import styles from './Create.module.css';
// Components
import Canvas from '../Canvas/Canvas';
import Toolbox from '../Toolbox/Toolbox';
import Palette from '../Palette/Palette';
import Preview from '../Preview/Preview';
import Final from '../Final/Final';
import Loading from '../Loading/Loading';
import PixelIcon from '../PixelIcon/PixelIcon';
import { TOOLS } from './tools';
import { useDrawing } from './useDrawing';
// Services
import { postArtifact } from '@/lib/api';
import { downloadPng } from '@/lib/download';
import { clearDraft, loadDraft, saveDraft } from '@/lib/draft';
import { BLANK_COLOR, CANVAS_SIZE, blankCanvas, encodePixels, floodFill, mirrorIndexes } from '@/lib/pixels';
import { useHydrated } from '@/lib/useHydrated';
// Types
import type { Symmetry } from '@/lib/pixels';
import type { Tool } from './tools';
type Step = 'draw' | 'details' | 'done';
type FormState = { name: string; description: string; author: string };

const EMPTY_FORM: FormState = { name: '', description: '', author: '' };

const Editor = () => {
    // States
    // Read once, when the editor first appears in the browser.
    const [draft] = useState(() => loadDraft());
    const { pixels, canUndo, canRedo, dispatch } = useDrawing(() => draft ?? blankCanvas());
    const [restored, setRestored] = useState<boolean>(draft !== null);
    const [step, setStep] = useState<Step>('draw');
    const [posting, setPosting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [artifactId, setArtifactId] = useState<string | null>(null);
    const [tool, setTool] = useState<Tool>('pencil');
    const [color, setColor] = useState<string>('#000000');
    const [symmetry, setSymmetry] = useState<Symmetry>('none');
    const [form, setForm] = useState<FormState>(EMPTY_FORM);

    // Effects
    // The drawing is kept in this browser as it changes.
    useEffect(() => {
        if (step !== 'done') saveDraft(pixels);
    }, [pixels, step]);
    // Keyboard: undo, redo and one letter per tool.
    useEffect(() => {
        if (step !== 'draw') return;
        const handleKey = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement | null;
            if (target?.closest('input, textarea, select, [contenteditable]')) return;
            const key = event.key.toLowerCase();
            if (event.metaKey || event.ctrlKey) {
                if (key === 'z') {
                    event.preventDefault();
                    dispatch({ type: event.shiftKey ? 'redo' : 'undo' });
                } else if (key === 'y') {
                    event.preventDefault();
                    dispatch({ type: 'redo' });
                }
                return;
            }
            if (event.altKey) return;
            const match = TOOLS.find((item) => item.key.toLowerCase() === key);
            if (match) setTool(match.id);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [step, dispatch]);

    // Handlers
    const handlePaint = (indexes: number[]) => {
        dispatch({ type: 'paint', indexes, color: tool === 'eraser' ? BLANK_COLOR : color });
    };
    const handleFill = (index: number) => {
        let next = pixels;
        for (const seed of mirrorIndexes(index, CANVAS_SIZE, symmetry)) {
            next = floodFill(next, CANVAS_SIZE, seed, color);
        }
        dispatch({ type: 'replace', pixels: next });
    };
    const handlePick = (index: number) => {
        setColor(pixels[index]);
        setTool('pencil');
    };
    const handleColor = (next: string) => {
        setColor(next);
        // Choosing a color means wanting to draw with it.
        if (tool === 'eraser' || tool === 'picker') setTool('pencil');
    };
    const handleClear = () => {
        setError(null);
        // One undoable step; clearing an already blank canvas is not a step.
        if (pixels.some((pixel) => pixel !== BLANK_COLOR)) dispatch({ type: 'replace', pixels: blankCanvas() });
    };
    const handleDownload = async () => {
        const saved = await downloadPng(pixels, CANVAS_SIZE, form.name);
        setError(saved ? null : 'Your browser could not create the picture.');
    };
    const handleComplete = () => {
        if (pixels.every((pixel) => pixel === pixels[0])) {
            setError('The canvas is empty. Draw something first!');
            return;
        }
        setError(null);
        setStep('details');
    };
    const handleFinish = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPosting(true);
        setError(null);
        const response = await postArtifact({ ...form, size: CANVAS_SIZE, pixels: encodePixels(pixels) });
        setPosting(false);
        if (response.success && response.data) {
            clearDraft();
            setArtifactId(response.data);
            setStep('done');
        } else {
            // The drawing and the form stay as they are, so nothing is lost.
            setError(response.message || 'Could not post your art. Please try again.');
        }
    };
    const handleReset = () => {
        dispatch({ type: 'reset', pixels: blankCanvas() });
        setStep('draw');
        setError(null);
        setArtifactId(null);
        setRestored(false);
        setForm(EMPTY_FORM);
    };

    if (posting) return <Loading />;

    if (step === 'done' && artifactId) {
        return <Final pixels={pixels} size={CANVAS_SIZE} name={form.name} artifactId={artifactId} onReset={handleReset} />;
    }

    if (step === 'details') {
        return (
            <Preview
                pixels={pixels}
                size={CANVAS_SIZE}
                form={form}
                setForm={setForm}
                error={error}
                onBack={() => {
                    setError(null);
                    setStep('draw');
                }}
                handleFinish={handleFinish}
            />
        );
    }

    return (
        <div className={styles.editor}>
            <div className={styles.stage}>
                <Canvas
                    pixels={pixels}
                    size={CANVAS_SIZE}
                    tool={tool}
                    symmetry={symmetry}
                    onStrokeStart={() => {
                        setError(null);
                        dispatch({ type: 'strokeStart' });
                    }}
                    onPaint={handlePaint}
                    onStrokeEnd={() => dispatch({ type: 'strokeEnd' })}
                    onFill={handleFill}
                    onPick={handlePick}
                />
                {error ? (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                ) : (
                    <p className={styles.hint}>
                        {restored && !canUndo
                            ? 'Welcome back! This is the drawing you left unfinished.'
                            : 'Your drawing is saved on this device as you go.'}
                    </p>
                )}
            </div>
            <div className={styles.side}>
                <Toolbox
                    tool={tool}
                    onTool={setTool}
                    symmetry={symmetry}
                    onSymmetry={setSymmetry}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={() => dispatch({ type: 'undo' })}
                    onRedo={() => dispatch({ type: 'redo' })}
                    onClear={handleClear}
                />
                <Palette color={color} onColor={handleColor} />
                <div className={styles.finish}>
                    <button className="btn btn--primary btn--large" onClick={handleComplete}>
                        Complete
                    </button>
                    <button className="btn" onClick={handleDownload} title="Save the drawing to your device as a PNG">
                        <PixelIcon name="download" size={12} /> Download PNG
                    </button>
                </div>
            </div>
        </div>
    );
};

// The saved draft lives in the browser, so the editor is only built there.
// Until then an empty canvas of the same size holds its place.
const Create = () => {
    const hydrated = useHydrated();
    if (!hydrated) {
        return (
            <div className={styles.editor}>
                <div className={styles.stage}>
                    <div className={styles.placeholder} />
                </div>
                <div className={styles.side} />
            </div>
        );
    }
    return <Editor />;
};

export default Create;
