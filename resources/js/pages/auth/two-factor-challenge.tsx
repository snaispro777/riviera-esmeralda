import { Form, Head } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useMemo, useState } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    TextField,
    Typography,
} from '@mui/material';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import AuthLayout from '@/layouts/auth-layout';
import { store } from '@/routes/two-factor/login';
import { whiteTextFieldSx } from './login';

export default function TwoFactorChallenge() {
    const [showRecoveryInput, setShowRecoveryInput] = useState<boolean>(false);
    const [code, setCode] = useState<string>('');

    const authConfigContent = useMemo<{
        title: string;
        description: string;
        toggleText: string;
    }>(() => {
        if (showRecoveryInput) {
            return {
                title: 'Código de recuperación',
                description:
                    'Por favor confirma el acceso a tu cuenta ingresando uno de tus códigos de emergencia.',
                toggleText: 'iniciar sesión usando un código de autenticación',
            };
        }

        return {
            title: 'Código de autenticación',
            description:
                'Ingresa el código proporcionado por tu aplicación de autenticación.',
            toggleText: 'iniciar sesión usando un código de recuperación',
        };
    }, [showRecoveryInput]);

    const toggleRecoveryMode = (clearErrors: () => void): void => {
        setShowRecoveryInput(!showRecoveryInput);
        clearErrors();
        setCode('');
    };

    return (
        <AuthLayout
            title={authConfigContent.title}
            description={authConfigContent.description}
        >
            <Head title="Autenticación de dos factores" />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Form
                    {...store.form()}
                    className="space-y-4"
                    resetOnError
                    resetOnSuccess={!showRecoveryInput}
                >
                    {({ errors, processing, clearErrors }) => (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {showRecoveryInput ? (
                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                    <Typography
                                        variant="body2"
                                        sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.825rem' }}
                                    >
                                        Código de recuperación
                                    </Typography>
                                    <TextField
                                        name="recovery_code"
                                        type="text"
                                        size="small"
                                        placeholder="Ingresa el código de recuperación"
                                        autoFocus={showRecoveryInput}
                                        required
                                        fullWidth
                                        variant="outlined"
                                        error={!!errors.recovery_code}
                                        helperText={errors.recovery_code}
                                        sx={whiteTextFieldSx}
                                    />
                                </Box>
                            ) : (
                                <div className="flex flex-col items-center justify-center space-y-3 text-center">
                                    <div className="flex w-full items-center justify-center">
                                        <InputOTP
                                            name="code"
                                            maxLength={OTP_MAX_LENGTH}
                                            value={code}
                                            onChange={(value) => setCode(value)}
                                            disabled={processing}
                                            pattern={REGEXP_ONLY_DIGITS}
                                        >
                                            <InputOTPGroup>
                                                {Array.from(
                                                    { length: OTP_MAX_LENGTH },
                                                    (_, index) => (
                                                        <InputOTPSlot
                                                            key={index}
                                                            index={index}
                                                        />
                                                    ),
                                                )}
                                            </InputOTPGroup>
                                        </InputOTP>
                                    </div>
                                    {errors.code && (
                                        <Typography variant="caption" sx={{ color: '#DC2626', fontWeight: 600 }}>
                                            {errors.code}
                                        </Typography>
                                    )}
                                </div>
                            )}

                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                fullWidth
                                disabled={processing}
                                size="medium"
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
                                    'Continuar'
                                )}
                            </Button>

                            <Typography
                                variant="body2"
                                align="center"
                                sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 1, fontWeight: 500, fontSize: '0.825rem' }}
                            >
                                o puedes{' '}
                                <Box
                                    component="button"
                                    type="button"
                                    onClick={() => toggleRecoveryMode(clearErrors)}
                                    sx={{
                                        color: '#00E5FF',
                                        fontWeight: 700,
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        p: 0,
                                        fontFamily: 'inherit',
                                        fontSize: 'inherit',
                                    }}
                                >
                                    {authConfigContent.toggleText}
                                </Box>
                            </Typography>
                        </Box>
                    )}
                </Form>
            </Box>
        </AuthLayout>
    );
}
