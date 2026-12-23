import { Component, type ReactNode } from 'react';
import Notice from './Notice';

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <Notice title="Algo salió mal">
                <p>Tus datos están a salvo. Recarga la página para seguir.</p>
                <button type="button" onClick={() => window.location.reload()} className="btn btn-gold mt-6 w-full">Recargar</button>
            </Notice>
        );
    }
}
