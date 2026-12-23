import { useEffect, useSyncExternalStore, type ComponentType } from 'react';
import type { User } from 'firebase/auth';
import {
    PiCalendarDots, PiCalendarDotsFill, PiChartBar, PiChartBarFill, PiGear, PiGearFill,
    PiShoppingBag, PiShoppingBagFill, PiUsers, PiUsersFill,
} from 'react-icons/pi';
import { useAccess, type Access } from '@/access/access';
import AccessGate from '@/access/AccessGate';
import AgendaPage from '@/agenda/AgendaPage';
import ClientsPage from '@/clients/ClientsPage';
import ConfirmHost from '@/components/ConfirmHost';
import { toast } from '@/lib/toast';
import PurchasesPage from '@/purchases/PurchasesPage';
import SettingsPage from '@/settings/SettingsPage';
import SummaryPage from '@/summary/SummaryPage';

type Section = {
    id: string;
    label: string;
    Icon: ComponentType;
    ActiveIcon: ComponentType;
    Page: ComponentType;
    visible?: (access: Access) => boolean;
};

const SECTIONS: Section[] = [
    { id: 'agenda', label: 'Agenda', Icon: PiCalendarDots, ActiveIcon: PiCalendarDotsFill, Page: AgendaPage },
    { id: 'clientes', label: 'Clientes', Icon: PiUsers, ActiveIcon: PiUsersFill, Page: ClientsPage },
    { id: 'compras', label: 'Compras', Icon: PiShoppingBag, ActiveIcon: PiShoppingBagFill, Page: PurchasesPage },
    { id: 'resumen', label: 'Resumen', Icon: PiChartBar, ActiveIcon: PiChartBarFill, Page: SummaryPage, visible: ({ can }) => can('canSeeTotals') },
    { id: 'ajustes', label: 'Ajustes', Icon: PiGear, ActiveIcon: PiGearFill, Page: SettingsPage },
];

const onHashChange = (notify: () => void) => {
    window.addEventListener('hashchange', notify);
    return () => window.removeEventListener('hashchange', notify);
};

export default function Workspace({ user }: { user: User }) {
    return (
        <AccessGate user={user}>
            <Sections />
            <ConfirmHost />
        </AccessGate>
    );
}

function Sections() {
    const access = useAccess();
    const hash = useSyncExternalStore(onHashChange, () => window.location.hash.slice(1));
    const sections = SECTIONS.filter((s) => s.visible?.(access) ?? true);
    const active = sections.find((s) => s.id === hash) ?? sections[0];

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [active.id]);
    useEffect(announceCalendarResult, []);

    return (
        <div className="lg:grid lg:grid-cols-[15rem_1fr]">
            <nav
                aria-label="Secciones"
                className="fixed inset-x-0 bottom-0 z-30 flex h-[--tabbar] border-t border-mist-300 bg-white pb-[env(safe-area-inset-bottom,0px)] lg:sticky lg:inset-auto lg:top-0 lg:h-dvh lg:flex-col lg:gap-1 lg:border-t-0 lg:px-4 lg:py-8"
            >
                <img src="/logo-mark.webp" alt="Luna Beauty Studio" width={320} height={267} className="mx-auto mb-8 hidden w-32 lg:block" />
                {sections.map(({ id, label, Icon, ActiveIcon }) => {
                    const current = id === active.id;
                    return (
                        <a
                            key={id}
                            href={`#${id}`}
                            aria-current={current ? 'page' : undefined}
                            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs transition-colors duration-150 active:bg-mist-200 lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-4 lg:text-base ${current ? 'font-semibold text-ink lg:bg-mist-200' : 'font-medium text-ink-soft lg:hover:bg-mist'}`}
                        >
                            <span className="text-2xl">{current ? <ActiveIcon /> : <Icon />}</span>
                            {label}
                        </a>
                    );
                })}
            </nav>
            <main className="min-h-dvh min-w-0 pb-[--tabbar] lg:p-6 lg:pl-0">
                <active.Page key={active.id} />
            </main>
        </div>
    );
}

/** Al volver de Google, el servidor deja el resultado en ?calendar=… */
function announceCalendarResult() {
    const result = new URLSearchParams(window.location.search).get('calendar');
    if (!result) return;
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    if (result === 'conectado') toast('Google Calendar conectado. Tus próximas citas aparecerán allí.');
    else if (result === 'cancelado') toast('No se conectó Google Calendar.', 'warn');
    else toast('No se pudo conectar Google Calendar. Inténtalo otra vez y acepta el permiso del calendario.', 'error');
}
