import type { ReactNode } from 'react';

const SPARKS = [
    { left: '68%', top: '9%', size: 15, delay: '0s' },
    { left: '24%', top: '6%', size: 9, delay: '-2.5s' },
    { left: '64%', top: '84%', size: 11, delay: '-4s' },
];

/** Fondo de noche animado, con las estrellas de cuatro puntas del logo. */
export default function Sky({ className = '', children }: { className?: string; children: ReactNode }) {
    return (
        <div className={`sky on-night ${className}`}>
            <div className="sky-layer sky-stars" />
            <div className="sky-layer sky-stars" />
            <div className="sky-layer sky-glow" />
            {SPARKS.map(({ size, delay, ...at }) => (
                <svg key={at.left} aria-hidden viewBox="0 0 20 20" width={size} height={size} className="sky-layer sky-spark" style={{ ...at, animationDelay: delay }}>
                    <path d="M10 0c.7 6.2 3.8 9.3 10 10-6.2.7-9.3 3.8-10 10-.7-6.2-3.8-9.3-10-10 6.2-.7 9.3-3.8 10-10Z" />
                </svg>
            ))}
            {children}
        </div>
    );
}
