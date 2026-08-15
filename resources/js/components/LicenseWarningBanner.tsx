import { usePage, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, ShieldAlert, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LicenseWarningBanner() {
    const { props } = usePage<{
        licenseStatus?: {
            state: string;
            warningLevel: number;
            daysRemaining: number;
            expiresAt: string | null;
            isBlocked: boolean;
        };
    }>();

    const license = props.licenseStatus;
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        const isDismissed = sessionStorage.getItem('dismiss_license_warning') === 'true';
        if (isDismissed) {
            setDismissed(true);
        }
    }, []);

    if (!license || license.isBlocked || license.warningLevel === 0 || dismissed) {
        return null;
    }

    const handleDismiss = () => {
        sessionStorage.setItem('dismiss_license_warning', 'true');
        setDismissed(true);
    };

    const formatDate = (isoString: string | null) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const formattedExpiration = formatDate(license.expiresAt);

    if (license.warningLevel === 3 || license.state === 'EXPIRES_TODAY') {
        return (
            <div className="relative bg-rose-600 dark:bg-rose-700 text-white px-4 py-3 shadow-md transition-all">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pr-8 sm:pr-0">
                    <div className="flex items-start sm:items-center space-x-3">
                        <ShieldAlert className="w-5 h-5 flex-shrink-0 animate-pulse mt-0.5 sm:mt-0 text-white" />
                        <div className="text-sm">
                            <span className="font-bold uppercase tracking-wider bg-rose-800/80 px-2 py-0.5 rounded text-xs mr-2">
                                Vence Hoy
                            </span>
                            <span className="font-medium">
                                La licencia vence hoy ({formattedExpiration}). Podrá utilizar el sistema hasta las 11:59 p. m.
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 self-end sm:self-auto">
                        <Button size="sm" variant="secondary" asChild className="bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold">
                            <Link href="/settings/license">
                                Activar Renovación
                                <ChevronRight className="w-3.5 h-3.5 ml-1" />
                            </Link>
                        </Button>
                        <button
                            onClick={handleDismiss}
                            className="p-1 rounded-md hover:bg-rose-500 text-rose-100 hover:text-white transition-colors"
                            title="Cerrar aviso temporalmente"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (license.warningLevel === 2) {
        return (
            <div className="relative bg-amber-500 dark:bg-amber-600 text-slate-950 dark:text-white px-4 py-2.5 shadow-sm transition-all">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pr-8 sm:pr-0">
                    <div className="flex items-center space-x-3">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0 text-slate-950 dark:text-amber-100" />
                        <div className="text-sm font-medium">
                            La licencia vencerá en {license.daysRemaining} {license.daysRemaining === 1 ? 'día' : 'días'} ({formattedExpiration}). Realice el pago y envíe la constancia para recibir su código de renovación.
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 self-end sm:self-auto">
                        <Button size="sm" variant="outline" asChild className="bg-amber-950/10 border-amber-800/30 dark:bg-white/10 dark:border-white/20 text-xs font-semibold hover:bg-amber-950/20">
                            <Link href="/settings/license">
                                Ver información de renovación
                            </Link>
                        </Button>
                        <button
                            onClick={handleDismiss}
                            className="p-1 rounded-md hover:bg-black/10 transition-colors"
                            title="Cerrar aviso temporalmente"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Level 1: 5 days remaining
    return (
        <div className="relative bg-sky-600 dark:bg-sky-700 text-white px-4 py-2.5 shadow-sm transition-all">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pr-8 sm:pr-0">
                <div className="flex items-center space-x-3">
                    <Clock className="w-4 h-4 flex-shrink-0 text-sky-100" />
                    <div className="text-sm">
                        La licencia de uso vencerá el {formattedExpiration}. Para evitar la interrupción del servicio, realice el pago y envíe la constancia al proveedor.
                    </div>
                </div>
                <div className="flex items-center space-x-2 self-end sm:self-auto">
                    <Button size="sm" variant="secondary" asChild className="bg-white/15 hover:bg-white/25 text-white border-0 text-xs">
                        <Link href="/settings/license">
                            Ver información de renovación
                        </Link>
                    </Button>
                    <button
                        onClick={handleDismiss}
                        className="p-1 rounded-md hover:bg-white/15 text-sky-100 transition-colors"
                        title="Cerrar aviso temporalmente"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
