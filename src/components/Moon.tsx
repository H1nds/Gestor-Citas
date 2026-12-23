import { moonPhase } from '@/lib/moon';

const R = 50;

/** Contorno iluminado: medio círculo exterior más el terminador, que es media elipse. */
function litPath(age: number): string {
    const waxing = age < 0.5;
    const width = R * Math.cos(2 * Math.PI * age);
    // Vista desde el hemisferio sur: la luna creciente se ilumina por la izquierda.
    const outer = waxing ? 0 : 1;
    const inner = width > 0 === waxing ? 1 : 0;
    return `M50 0A${R} ${R} 0 0 ${outer} 50 100A${Math.abs(width)} ${R} 0 0 ${inner} 50 0Z`;
}

/** La luna de esta noche. */
export default function Moon({ className = '' }: { className?: string }) {
    const { age, name } = moonPhase();
    return (
        <svg viewBox="0 0 100 100" role="img" aria-label={`Hoy: ${name.toLowerCase()}`} className={className}>
            <defs>
                <radialGradient id="moon-gold" cx="38%" cy="34%" r="78%">
                    <stop offset="0" stopColor="#F1E4C6" />
                    <stop offset="0.55" stopColor="#D3BC8D" />
                    <stop offset="1" stopColor="#B79D69" />
                </radialGradient>
                <clipPath id="moon-lit">
                    <path d={litPath(age)} />
                </clipPath>
            </defs>
            <circle cx="50" cy="50" r="50" fill="#3A3468" />
            <g clipPath="url(#moon-lit)">
                <circle cx="50" cy="50" r="50" fill="url(#moon-gold)" />
                <g fill="#A78B56" opacity="0.28">
                    <circle cx="34" cy="36" r="11" />
                    <circle cx="62" cy="27" r="7" />
                    <circle cx="67" cy="58" r="13" />
                    <circle cx="40" cy="69" r="8" />
                    <circle cx="25" cy="55" r="4" />
                </g>
            </g>
        </svg>
    );
}
