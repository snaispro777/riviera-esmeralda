import { useState } from 'react';
import { Form, Head } from '@inertiajs/react';
import {
    Box,
    Button,
    CircularProgress,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
} from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout from '@/layouts/auth-layout';
import { store } from '@/routes/password/confirm';
import { whiteTextFieldSx } from './login';

export default function ConfirmPassword() {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <AuthLayout
            title="Confirma tu contraseña"
            description="Esta es una zona segura de la aplicación. Confirme su contraseña antes de continuar."
        >
            <Head title="Confirmar contraseña" />

            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.825rem' }}
                            >
                                Contraseña
                            </Typography>
                            <TextField
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                size="small"
                                required
                                autoFocus
                                fullWidth
                                variant="outlined"
                                autoComplete="current-password"
                                placeholder="••••••••"
                                error={!!errors.password}
                                helperText={errors.password}
                                sx={whiteTextFieldSx}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                    size="small"
                                                    sx={{ color: '#475569', p: 0.5 }}
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="size-4" />
                                                    ) : (
                                                        <Eye className="size-4" />
                                                    )}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            disabled={processing}
                            size="medium"
                            data-test="confirm-password-button"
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
                                'Confirmar contraseña'
                            )}
                        </Button>
                    </Box>
                )}
            </Form>
        </AuthLayout>
    );
}
