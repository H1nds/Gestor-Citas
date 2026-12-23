const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

/** Fase lunar media del momento. `age` va de 0 (nueva) a 1, con la llena en 0,5. */
export function moonPhase(date = new Date()) {
    const cycles = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000 / SYNODIC_MONTH;
    const age = cycles - Math.floor(cycles);
    const names = ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'];
    return { age, name: names[Math.round(age * 8) % 8] };
}
