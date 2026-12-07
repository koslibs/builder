import type { ButtonProps } from './button-props.js';

import styles from './button.module.css';

export type { ButtonProps } from './button-props.js';

export function Button({ label, disabled = false }: ButtonProps) {
    return (
        <button type="button" className={styles.button} disabled={disabled}>
            {label}
        </button>
    );
}
