import { memo } from 'react';
// Styles
import styles from './Pixel.module.css';
// Types
type PixelProps = {
    color: string;
};

// One cell of the drawing canvas. Drawing itself is handled by the Canvas around it.
const Pixel = ({ color }: PixelProps) => {
    return <div className={styles.pixel} style={{ backgroundColor: color }} />;
};

export default memo(Pixel);
