import { useForm, usePage, Head, Link } from '@inertiajs/react';
import { useState, FormEvent } from 'react';
import { ShieldAlert, Copy, Check, Lock, LogOut, KeyRound, PhoneCall, HelpCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface ExpiredPageProps {
    licenseStatus: {
        state: string;
        expiresAt: string | null;
        reason: string | null;
        installationId: string;
        clientId?: string;
    };
    contact: {
        name: string;
        phone: string;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export default function Expired() {
    const { licenseStatus, contact } = usePage<ExpiredPageProps>().props;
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
        if (!isoString) return 'No registrada';
        return new Date(isoString).toLocaleDateString('es-PE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
            <Head title="Licencia Vencida" />

            {/* Background Ambient Glows */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-xl relative z-10">
                {/* Header Badge */}
                <div className="flex justify-center mb-6">
                    <div className="inline-flex items-center space-x-2 bg-rose-500/10 border border-rose-500/30 px-4 py-1.5 rounded-full text-rose-400 text-xs font-semibold tracking-wide uppercase">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Acceso Restringido</span>
                    </div>
                </div>

                {/* Main Card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
                    <div className="text-center space-y-2">
                        <div className="mx-auto w-14 h-14 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center text-rose-400 mb-4">
                            <ShieldAlert className="w-8 h-8" />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Licencia vencida
                        </h1>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-lg mx-auto">
                            La licencia de uso de esta aplicación ha vencido. Sus datos permanecen almacenados e íntegros. Después de realizar el pago y recibir el código de renovación, ingréselo a continuación para restablecer el acceso.
                        </p>
                    </div>

                    {/* Expiration Details Box */}
                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-1 pb-2 border-b border-slate-800/60">
                            <span>Vencimiento registrado:</span>
                            <span className="font-semibold text-rose-300">
                                {formatDate(licenseStatus.expiresAt)}
                            </span>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs text-slate-400 font-medium block">
                                Identificador de instalación de este equipo:
                            </label>
                            <div className="flex items-center space-x-2">
                                <code className="flex-1 bg-slate-900 border border-slate-800 text-emerald-400 text-sm font-mono px-3 py-2 rounded-lg select-all overflow-x-auto">
                                    {licenseStatus.installationId}
                                </code>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCopyInstallationId}
                                    className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-4 h-4 mr-1.5 text-emerald-400" />
                                            Copiado
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4 mr-1.5" />
                                            Copiar
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Activation Form */}
                    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                        <div className="space-y-2">
                            <Label htmlFor="license_code" className="text-slate-200 text-sm font-medium flex items-center justify-between">
                                <span className="flex items-center space-x-2">
                                    <KeyRound className="w-4 h-4 text-emerald-400" />
                                    <span>Código de renovación:</span>
                                </span>
                                <span className="text-xs text-slate-500 font-normal">Formato LIC1</span>
                            </Label>
                            <textarea
                                id="license_code"
                                value={data.license_code}
                                onChange={(e) => setData('license_code', e.target.value)}
                                placeholder="Pegue aquí su código de renovación (ej. LIC1.eyJ...)"
                                rows={4}
                                className="w-full bg-slate-950/90 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder:text-slate-600 rounded-xl p-3 text-xs font-mono resize-none transition-all"
                            />
                            {errors.license_code && (
                                <p className="text-xs text-rose-400 font-medium mt-1">
                                    {errors.license_code}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            disabled={processing || !data.license_code.trim()}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-emerald-900/30 transition-all text-sm"
                        >
                            {processing ? (
                                <span className="flex items-center justify-center space-x-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Verificando y activando...</span>
                                </span>
                            ) : (
                                'Activar renovación'
                            )}
                        </Button>
                    </form>

                    {/* Footer Contact & Logout */}
                    <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
                        <div className="flex items-center space-x-2 text-slate-400">
                            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Soporte: <strong className="text-slate-200">{contact.name || 'Proveedor'}</strong> {contact.phone && `(${contact.phone})`}</span>
                        </div>

                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="inline-flex items-center space-x-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Cerrar sesión</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
