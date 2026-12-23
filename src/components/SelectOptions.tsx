/** Opciones de un <select> que conservan un valor antiguo que ya no está en la lista. */
export default function SelectOptions({ options, current }: { options: string[]; current: string }) {
    const all = !current || options.includes(current) ? options : [current, ...options];
    return all.map((o) => <option key={o}>{o}</option>);
}
