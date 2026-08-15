import { Form, Head, Link } from '@inertiajs/react';
import {
    Box,
    Button,
    CircularProgress,
    TextField,
    Typography,
} from '@mui/material';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';
import { email } from '@/routes/password';
import { whiteTextFieldSx } from './login';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <AuthLayout
            title="¿Olvidaste tu contraseña?"
            description="Ingresa tu correo electrónico para recibir un enlace de restablecimiento"
        >
            <Head title="¿Olvidaste tu contraseña?" />

            {status && (
                <Typography variant="body2" align="center" sx={{ mb: 2, fontWeight: 600, color: '#4CAF50' }}>
                    {status}
                </Typography>
            )}

            <Form {...email.form()} className="flex flex-col gap-4">
                {({ processing, errors }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.825rem' }}
                            >
                                Correo electrónico
                            </Typography>
                            <TextField
                                id="email"
                                name="email"
                                type="email"
                                size="small"
                                required
                                autoFocus
                                fullWidth
                                variant="outlined"
                                tabIndex={1}
                                autoComplete="email"
                                placeholder="correo@ejemplo.com"
                                error={!!errors.email}
                                helperText={errors.email}
                                sx={whiteTextFieldSx}
                            />
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            disabled={processing}
                            size="medium"
                            data-test="email-password-reset-link-button"
                            sx={{
                                py: 1.1,
                                mt: 1,
                                fontWeight: 700,
                                borderRadius: 1.5,
                                textTransform: 'none',
                                fontSize: '0.9rem',
                                boxShadow: '0 4px 14px rgba(0, 151, 167, 0.4)',
                                '&:hover': {
                                    bgcolor: '#00838F',
                                    boxShadow: '0 6px 20px rgba(0, 151, 167, 0.6)',
                                },
                            }}
                        >
                            {processing ? (
                                <CircularProgress size={22} sx={{ color: '#FFFFFF' }} />
                            ) : (
                                'Enviar enlace de restablecimiento'
                            )}
                        </Button>

                        <Typography
                            variant="body2"
                            align="center"
                            sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 1, fontWeight: 500, fontSize: '0.825rem' }}
                        >
                            O bien, volver a{' '}
                            <Link
                                href={login()}
                                tabIndex={2}
                                style={{
                                    color: '#00E5FF',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                }}
                            >
                                Iniciar sesión
                            </Link>
                        </Typography>
                    </Box>
                )}
            </Form>
        </AuthLayout>
    );
}
