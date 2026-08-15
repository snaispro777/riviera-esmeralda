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
import { update } from '@/routes/password';
import { whiteTextFieldSx } from './login';

type Props = {
    token: string;
    email: string;
};

export default function ResetPassword({ token, email }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    return (
        <AuthLayout
            title="Restablecer contraseña"
            description="Ingresa tu nueva contraseña a continuación"
        >
            <Head title="Restablecer contraseña" />

            <Form
                {...update.form()}
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
            >
                {({ processing, errors }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Email Address */}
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
                                fullWidth
                                variant="outlined"
                                value={email}
                                slotProps={{
                                    input: { readOnly: true },
                                }}
                                error={!!errors.email}
                                helperText={errors.email}
                                sx={whiteTextFieldSx}
                            />
                        </Box>

                        {/* Nueva Contraseña */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.825rem' }}
                            >
                                Nueva contraseña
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
                                autoComplete="new-password"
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

                        {/* Confirmar Contraseña */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.825rem' }}
                            >
                                Confirmar nueva contraseña
                            </Typography>
                            <TextField
                                id="password_confirmation"
                                name="password_confirmation"
                                type={showConfirmPassword ? 'text' : 'password'}
                                size="small"
                                required
                                fullWidth
                                variant="outlined"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                error={!!errors.password_confirmation}
                                helperText={errors.password_confirmation}
                                sx={whiteTextFieldSx}
                                slotProps={{
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    edge="end"
                                                    size="small"
                                                    sx={{ color: '#475569', p: 0.5 }}
                                                >
                                                    {showConfirmPassword ? (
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
                            data-test="reset-password-button"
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
                                'Restablecer contraseña'
                            )}
                        </Button>
                    </Box>
                )}
            </Form>
        </AuthLayout>
    );
}
