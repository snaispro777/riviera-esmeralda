import React, { useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Button, CircularProgress } from '@mui/material';
import { Bus, Upload, CheckCircle2 } from 'lucide-react';
import { useNotification } from '@/components/ui/notification';
import { getLogoSrc } from '@/lib/logo';

export function SeatingTitleUpdaterCard() {
    const { seatingHeaderFile, seatingHeaderVersion } = usePage().props as {
        seatingHeaderFile?: string | null;
        seatingHeaderVersion?: string | null;
    };

    const { data, setData, post, processing, reset } = useForm({
        seating_header: null as File | null,
    });
    const { notify } = useNotification();
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setData('seating_header', file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.seating_header) return;

        post(route('seating-header.upload'), {
            onSuccess: () => {
                notify({
                    type: 'success',
                    message: 'Imagen del título de planilla actualizada correctamente.',
                });
                setPreview(null);
                reset();
            },
            onError: () => {
                notify({
                    type: 'error',
                    message: 'Error al subir la imagen del título de la planilla.',
                });
            },
            preserveScroll: true,
            preserveState: false,
        });
    };

    // Si hay un seatingHeaderFile personalizado guardado, se usa ese; sino fallback a /img/riviera-titulo.png
    const currentHeaderSrc = seatingHeaderFile
        ? getLogoSrc(seatingHeaderFile, seatingHeaderVersion)
        : '/img/riviera-titulo.png';

    return (
        <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-[#1e1e1e]">
            <div>
                <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-lg bg-violet-50 p-2.5 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
                        <Bus className="size-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            Imagen Título de Planilla de Asientos
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                            Imagen del encabezado de la planilla de bus (Dimensión rectangular).
                        </p>
                    </div>
                </div>

                {/* Previsualización en marco rectangular */}
                <div className="my-3 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/60 p-3 dark:border-neutral-800 dark:bg-neutral-800/30">
                    <div className="flex w-full flex-col items-center gap-2">
                        <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xs dark:border-neutral-700 dark:bg-neutral-950/60">
                            <img
                                src={preview || currentHeaderSrc}
                                alt="Título de Planilla (Rectangular)"
                                className="h-full max-w-full object-contain"
                            />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                            {preview ? 'Previsualización seleccionada (Rectangular)' : 'Imagen de título actual (Rectangular)'}
                        </span>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-3">
                <input
                    accept="image/png"
                    className="hidden"
                    id="dashboard-seating-header-upload-input"
                    type="file"
                    onChange={handleFileChange}
                />

                <div className="flex items-center justify-between gap-2">
                    <label htmlFor="dashboard-seating-header-upload-input" className="w-full">
                        <Button
                            variant="outlined"
                            component="span"
                            size="small"
                            fullWidth
                            disabled={processing}
                            startIcon={<Upload className="size-4" />}
                            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                        >
                            {preview ? 'Cambiar imagen' : 'Seleccionar imagen de título'}
                        </Button>
                    </label>

                    {data.seating_header && (
                        <Button
                            size="small"
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={processing}
                            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, px: 3, whiteSpace: 'nowrap' }}
                            startIcon={processing ? <CircularProgress size={16} color="inherit" /> : <CheckCircle2 className="size-4" />}
                        >
                            {processing ? 'Guardando...' : 'Guardar Título'}
                        </Button>
                    )}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                    * Proporción rectangular (ej. 600x200px). Formato: Solo PNG (Máx. 3MB).
                </p>
            </form>
        </div>
    );
}
