import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Button, Box, Typography, CircularProgress, Alert } from '@mui/material';
import { CloudUpload as CloudUploadIcon } from '@mui/icons-material';
import { useNotification } from '@/components/ui/notification';

export default function LogoUploader() {
    const { data, setData, post, processing, errors, reset } = useForm({
        logo: null as File | null,
    });
    const { notify }  = useNotification();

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
        post(route('logo.upload'), {
            onSuccess: () => {
                notify({
                    type: 'success',
                    message: 'Logo subido exitosamente.',})
            },
            onError: (errors) => {
                notify({
                    type: 'error',
                    message: 'Error al subir el logo.',
                })
            },
            preserveScroll: true,
            preserveState: true,
            onFinish: () => {
                reset();
            }
        });
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                p: 2,
                gap: 2
            }}
        >
            <Typography variant="subtitle2" color="textSecondary" align="center">
                Subir Logo (Máx 300x220px)
            </Typography>

            {preview ? (
                <Box sx={{ position: 'relative', maxWidth: '100%', maxHeight: 150 }}>
                    <img
                        src={preview}
                        alt="Preview"
                        className="max-h-[150px] max-w-full object-contain"
                    />
                </Box>
            ) : (
                <Box sx={{ border: '2px dashed #ccc', borderRadius: 2, p: 2, textAlign: 'center', width: '80%' }}>
                    <CloudUploadIcon sx={{ fontSize: 40, color: '#ccc' }} />
                </Box>
            )}

            <input
                accept="image/png"
                className="hidden"
                id="logo-upload-input"
                type="file"
                onChange={handleFileChange}
            />
           <div className={'flex main-gap'}>
               <label htmlFor="logo-upload-input">
                   <Button variant="outlined" component="span" size="small" disabled={processing}>
                       Seleccionar Otro
                   </Button>
               </label>

               {data.logo && (
                   <Button
                       size="small"
                       type="submit"
                       variant="contained"
                       color="primary"
                       disabled={processing}
                       startIcon={processing ? <CircularProgress size={20} /> : null}
                   >
                       {processing ? 'Subiendo...' : 'Guardar Logo'}
                   </Button>
               )}
           </div>
        </Box>
    );
}
