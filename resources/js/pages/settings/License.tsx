import { useForm, usePage, Head } from '@inertiajs/react';
import { useState, FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ShieldCheck, Copy, Check, KeyRound, Clock, AlertTriangle, Calendar, Building2, HelpCircle } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Licencia de Software',
        href: '/settings/license',
    },
];

interface SettingsLicenseProps {
    licenseStatus: {
        state: string;
        expiresAt: string | null;
        startsAt: string | null;
        issuedAt: string | null;
        daysRemaining: number;
        warningLevel: number;
        reason: string | null;
        installationId: string;
        clientId: string | null;
        sequence: number | null;
        activatedAt: string | null;
        isBlocked: boolean;
    };
    contact: {
        name: string;
        phone: string;
    };
    [key: string]: unknown;
}

export default function LicenseSettings() {
    const { licenseStatus, contact } = usePage<SettingsLicenseProps>().props;
    const [copied, setCopied] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        license_code: '',
    });

    const handleCopyInstallationId = () => {
        if (licenseStatus.installationId) {
            navigator.clipboard.writeText(licenseStatus.installationId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/license/activate', {
            preserveScroll: true,
            onSuccess: () => reset('license_code'),
        });
    };

    const formatDate = (isoString: string | null) => {
        if (!isoString) return 'No disponible';
        return new Date(isoString).toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getStatusBadge = () => {
        switch (licenseStatus.state) {
            case 'ACTIVE':
                return (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Licencia Activa</span>
                    </span>
                );
            case 'EXPIRING':
            case 'EXPIRES_TODAY':
                return (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{licenseStatus.state === 'EXPIRES_TODAY' ? 'Vence Hoy' : 'Próxima a vencer'}</span>
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Licencia Vencida o No Configurada</span>
                    </span>
                );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Licencia de Software" />
            <SettingsLayout>
                <div className="space-y-6">
                    <Heading
                        title="Licencia de Software"
                        description="Inspecciona el estado de la vigencia mensual e ingresa códigos de renovación."
                    />

                    {/* Status Card */}
                    <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                            <div className="flex items-center space-x-3">
                                <Building2 className="w-5 h-5 text-primary" />
                                <div>
                                    <h3 className="font-bold text-foreground text-sm">Estado del Sistema</h3>
                                    <p className="text-xs text-muted-foreground">Riviera Esmeralda</p>
                                </div>
                            </div>
                            {getStatusBadge()}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="space-y-1">
                                <span className="text-muted-foreground font-medium">Identificador de instalación:</span>
                                <div className="flex items-center space-x-2 bg-muted/60 p-2 rounded-lg border border-border font-mono font-bold text-foreground">
                                    <span className="truncate">{licenseStatus.installationId || 'No generado'}</span>
                                    <button
                                        type="button"
                                        onClick={handleCopyInstallationId}
                                        className="p-1 hover:bg-background rounded text-muted-foreground hover:text-foreground transition-colors"
                                        title="Copiar ID"
                                    >
                                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <span className="text-muted-foreground font-medium">Cliente asignado:</span>
                                <div className="p-2 rounded-lg border border-border bg-background font-mono text-foreground">
                                    {licenseStatus.clientId || 'Cliente local'}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <span className="text-muted-foreground font-medium flex items-center space-x-1">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>Inicio de vigencia:</span>
                                </span>
                                <p className="font-semibold text-foreground">{formatDate(licenseStatus.startsAt)}</p>
                            </div>

                            <div className="space-y-1">
                                <span className="text-muted-foreground font-medium flex items-center space-x-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>Fecha de vencimiento:</span>
                                </span>
                                <p className="font-semibold text-foreground">
                                    {formatDate(licenseStatus.expiresAt)}{' '}
                                    <span className="text-muted-foreground font-normal">
                                        ({licenseStatus.daysRemaining} días restantes)
                                    </span>
                                </p>
                            </div>
                        </div>

                        {licenseStatus.activatedAt && (
                            <div className="pt-2 text-[11px] text-muted-foreground border-t border-border flex justify-between">
                                <span>Última renovación activada:</span>
                                <span>{formatDate(licenseStatus.activatedAt)} {licenseStatus.sequence ? `(Secuencia #${licenseStatus.sequence})` : ''}</span>
                            </div>
                        )}
                    </div>

                    {/* Activation Form */}
                    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
                        <div className="space-y-1">
                            <h3 className="font-bold text-foreground text-sm flex items-center space-x-2">
                                <KeyRound className="w-4 h-4 text-emerald-500" />
                                <span>Introducir código de renovación</span>
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Pegue a continuación el código emitido por el proveedor tras confirmar su abono mensual.
                            </p>
                            <textarea
                                id="license_code"
                                value={data.license_code}
                                onChange={(e) => setData('license_code', e.target.value)}
                                placeholder="LIC1.eyJ..."
                                rows={3}
                                className="w-full bg-background border border-input focus:border-ring rounded-lg p-3 text-xs font-mono resize-none"
                            />
                            {errors.license_code && (
                                <p className="text-xs font-medium text-destructive mt-1">
                                    {errors.license_code}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={processing || !data.license_code.trim()}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                            {processing ? 'Verificando y activando...' : 'Activar renovación'}
                        </Button>
                    </form>

                    {/* Supplier info footer */}
                    <div className="bg-muted/50 rounded-xl p-4 border border-border flex items-start space-x-3 text-xs text-muted-foreground">
                        <HelpCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-semibold text-foreground">Soporte y Renovaciones</p>
                            <p className="mt-0.5">
                                Para consultar su constancia de pago o solicitar ayuda técnica, contacte con <strong className="text-foreground">{contact.name || 'Proveedor del sistema'}</strong> {contact.phone && `al teléfono ${contact.phone}`}.
                            </p>
                        </div>
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
