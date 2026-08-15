import React, { useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Button, CircularProgress } from '@mui/material';
import { Image, Upload, CheckCircle2 } from 'lucide-react';
import { useNotification } from '@/components/ui/notification';
import { getLogoSrc } from '@/lib/logo';

export function LogoUpdaterCard() {
    const { logoFile, logoVersion } = usePage().props as {
        logoFile?: string | null;
        logoVersion?: string | null;
    };

    const { data, setData, post, processing, reset } = useForm({
        logo: null as File | null,
    });
    const { notify } = useNotification();
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setData('logo', file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.logo) return;

        post(route('logo.upload'), {
            onSuccess: () => {
                notify({
                    type: 'success',
                    message: 'Logo de la aplicación actualizado correctamente.',
                });
                setPreview(null);
                reset();
            },
            onError: () => {
                notify({
                    type: 'error',
                    message: 'Error al subir el logo.',
                });
            },
            preserveScroll: true,
            preserveState: false,
        });
    };

    const currentLogoSrc = getLogoSrc(logoFile ?? 'app-logo.png', logoVersion);

    return (
        <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-[#1e1e1e]">
            <div>
                <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-cyan-50 p-2.5 text-cyan-600 dark:bg-cyan-950/50 dark:text-cyan-400">
                        <Image className="size-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            Logo de la Aplicación Web
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                            Logo principal del sistema (Dimensión strictly cuadrada 1:1).
                        </p>
                    </div>
                </div>

                {/* Previsualización en marco estrictamente cuadrado (1:1) */}
                <div className="my-3 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/60 p-3 dark:border-neutral-800 dark:bg-neutral-800/30">
                    <div className="flex flex-col items-center gap-2">
                        <div className="flex aspect-square h-28 w-28 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xs dark:border-neutral-700 dark:bg-neutral-950/60">
                            <img
                                src={preview || currentLogoSrc}
                                alt="Logo App (Cuadrado)"
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                            {preview ? 'Previsualización seleccionada (Cuadrado 1:1)' : 'Logo en uso (Cuadrado 1:1)'}
                        </span>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-3">
                <input
                    accept="image/png"
                    className="hidden"
                    id="dashboard-logo-upload-input"
                    type="file"
                    onChange={handleFileChange}
                />

                <div className="flex items-center justify-between gap-2">
                    <label htmlFor="dashboard-logo-upload-input" className="w-full">
                        <Button
                            variant="outlined"
                            component="span"
                            size="small"
                            fullWidth
                            disabled={processing}
                            startIcon={<Upload className="size-4" />}
                            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                        >
                            {preview ? 'Cambiar imagen' : 'Seleccionar logo cuadrado'}
                        </Button>
                    </label>

                    {data.logo && (
                        <Button
                            size="small"
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={processing}
                            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, px: 3, whiteSpace: 'nowrap' }}
                            startIcon={processing ? <CircularProgress size={16} color="inherit" /> : <CheckCircle2 className="size-4" />}
                        >
                            {processing ? 'Guardando...' : 'Guardar Logo'}
                        </Button>
                    )}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                    * Proporción cuadrada 1:1 (ej. 200x200px). Formato: Solo PNG (Máx. 2MB).
                </p>
            </form>
        </div>
    );
}
