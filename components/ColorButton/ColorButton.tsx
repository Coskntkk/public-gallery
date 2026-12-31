// Styles
import styles from './ColorButton.module.css';
// Types
type ColorButtonProps = {
    color: string;
    selected: boolean;
    onClick: () => void;
};

const ColorButton = ({ color, selected, onClick }: ColorButtonProps) => {
    return (
        <button
            className={styles.colorBtn}
            onClick={onClick}
            style={{ backgroundColor: color }}
            aria-label={`Color ${color}`}
            aria-pressed={selected}
            title={color}
        ></button>
    );
};

export default ColorButton;
