// Styles
import styles from './Toolbox.module.css';
// Components
import PixelIcon from '../PixelIcon/PixelIcon';
import { SYMMETRIES, TOOLS } from '../Create/tools';
// Types
import type { Tool } from '../Create/tools';
import type { Symmetry } from '@/lib/pixels';
type ToolboxProps = {
    tool: Tool;
    onTool: (tool: Tool) => void;
    symmetry: Symmetry;
    onSymmetry: (symmetry: Symmetry) => void;
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
    onClear: () => void;
};

const Toolbox = ({ tool, onTool, symmetry, onSymmetry, canUndo, canRedo, onUndo, onRedo, onClear }: ToolboxProps) => {
    return (
        <div className={styles.toolbox}>
            <div className={styles.section}>
                <span className="eyebrow">Tools</span>
                <div className={styles.buttons} role="group" aria-label="Tools">
                    {TOOLS.map(({ id, label, icon, key }) => (
                        <button
                            key={id}
                            className={`btn ${styles.tool}`}
                            aria-pressed={tool === id}
                            aria-label={label}
                            title={`${label} (${key})`}
                            onClick={() => onTool(id)}
                        >
                            <PixelIcon name={icon} />
                        </button>
                    ))}
                </div>
            </div>
            <div className={styles.section}>
                <span className="eyebrow">Edit</span>
                <div className={styles.buttons} role="group" aria-label="Edit">
                    <button className={`btn ${styles.tool}`} aria-label="Undo" title="Undo (Ctrl/⌘ Z)" onClick={onUndo} disabled={!canUndo}>
                        <PixelIcon name="undo" />
                    </button>
                    <button className={`btn ${styles.tool}`} aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)" onClick={onRedo} disabled={!canRedo}>
                        <PixelIcon name="undo" flip />
                    </button>
                    <button className={`btn ${styles.tool}`} aria-label="Clear the canvas" title="Clear the canvas" onClick={onClear}>
                        <PixelIcon name="clear" />
                    </button>
                </div>
            </div>
            <div className={styles.section}>
                <span className="eyebrow">Mirror</span>
                <div className={styles.buttons} role="group" aria-label="Mirror">
                    {SYMMETRIES.map(({ id, label, icon }) => (
                        <button
                            key={id}
                            className={`btn ${styles.tool}`}
                            aria-pressed={symmetry === id}
                            aria-label={label}
                            title={label}
                            onClick={() => onSymmetry(id)}
                        >
                            <PixelIcon name={icon} />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Toolbox;
