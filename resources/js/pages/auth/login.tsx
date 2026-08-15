import { useState } from 'react';
import { Form, Head, Link } from '@inertiajs/react';
import {
    Box,
    Button,
    Checkbox,
    CircularProgress,
    FormControlLabel,
    IconButton,
    InputAdornment,
    TextField,
    Typography,
} from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export const whiteTextFieldSx = {
    '& .MuiInputBase-root': {
        color: '#000000 !important',
        bgcolor: '#FFFFFF !important',
        borderRadius: 1.5,
        fontSize: '0.875rem',
        '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#0097A7',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#0097A7',
            borderWidth: 2,
        },
    },
    '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#CBD5E1',
    },
    '& .MuiFormHelperText-root': {
        color: '#DC2626',
        fontWeight: 600,
        mx: 0,
        mt: 0.5,
        fontSize: '0.75rem',
    },
    '& input': {
        py: 1,
        px: 1.5,
        color: '#000000 !important',
    },
    '& input:-webkit-autofill': {
        WebkitBoxShadow: '0 0 0 100px #ffffff inset !important',
        WebkitTextFillColor: '#000000 !important',
        caretColor: '#000000',
        borderRadius: 1.5,
    },
    '& input::placeholder': {
        color: '#64748B !important',
        opacity: '1 !important',
    },
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <AuthLayout
            title="Inicia sesión en tu cuenta"
            description="Ingresa tu correo electrónico y contraseña para acceder"
        >
            <Head title="Iniciar sesión" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Campo Correo Electrónico */}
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

                        {/* Campo Contraseña */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography
                                    variant="body2"
                                    sx={{ color: '#FFFFFF', fontWeight: 600, fontSize: '0.825rem' }}
                                >
                                    Contraseña
                                </Typography>
                                {canResetPassword && (
                                    <Link
                                        href={request()}
                                        tabIndex={5}
                                        style={{
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            color: '#00E5FF',
                                            textDecoration: 'none',
                                        }}
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </Link>
                                )}
                            </Box>
                            <TextField
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                size="small"
                                required
                                fullWidth
                                variant="outlined"
                                tabIndex={2}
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

                        {/* Recordarme */}
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: -0.5 }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        size="small"
                                        tabIndex={3}
                                        sx={{
                                            color: 'rgba(255, 255, 255, 0.7)',
                                            p: 0.5,
                                            mr: 0.5,
                                            '&.Mui-checked': {
                                                color: '#00E5FF',
                                            },
                                        }}
                                    />
                                }
                                label={
                                    <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 500, fontSize: '0.825rem' }}>
                                        Recuérdame
                                    </Typography>
                                }
                            />
                        </Box>

                        {/* Botón de Submit */}
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            disabled={processing}
                            size="medium"
                            data-test="login-button"
                            sx={{
                                py: 1.1,
                                mt: 0.5,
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
                                'Iniciar sesión'
                            )}
                        </Button>

                        {/*canRegister && (
                            <Typography
                                variant="body2"
                                align="center"
                                sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 1, fontWeight: 500, fontSize: '0.825rem' }}
                            >
                                ¿No tienes cuenta?{' '}
                                <Link
                                    href={register()}
                                    tabIndex={5}
                                    style={{
                                        color: '#00E5FF',
                                        fontWeight: 700,
                                        textDecoration: 'none',
                                    }}
                                >
                                    Regístrate
                                </Link>
                            </Typography>
                        )*/}
                    </Box>
                )}
            </Form>

            {status && (
                <Typography variant="body2" align="center" sx={{ mt: 2, fontWeight: 600, color: '#4CAF50' }}>
                    {status}
                </Typography>
            )}
        </AuthLayout>
    );
}
