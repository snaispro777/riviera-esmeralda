import { useEffect, useState, FormEvent } from 'react';
import { Form, Head, Link, router } from '@inertiajs/react';
import {
    Box,
    Button,
    CircularProgress,
    IconButton,
    InputAdornment,
    Modal,
    TextField,
    Typography,
} from '@mui/material';
import { Eye, EyeOff, Lock, ShieldAlert, KeyRound } from 'lucide-react';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';
import { store } from '@/routes/register';
import { whiteTextFieldSx } from './login';
// Clave maestra del creador del sistema (Cargada desde VITE_ADMIN_PASSWORD en el .env)
const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PASSWORD as string) || 'foxsnais231';

const modalBoxStyle = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '92%', sm: 420 },
    bgcolor: '#0F172A',
    color: '#FFFFFF',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
    borderRadius: 3,
    p: 3.5,
    outline: 'none',
};

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Estado de la clave de administrador para el modal de acceso
    const [openAdminPasswordModal, setOpenAdminPasswordModal] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [adminPasswordInput, setAdminPasswordInput] = useState('');
    const [showAdminPasswordInput, setShowAdminPasswordInput] = useState(false);
    const [adminAuthError, setAdminAuthError] = useState('');

    // Abrir modal automáticamente al cargar la página si no está autorizado
    useEffect(() => {
        if (!isAuthorized) {
            setOpenAdminPasswordModal(true);
        }
    }, [isAuthorized]);

    // Handler para verificar la contraseña de desarrollador/administrador
    const handleVerifyAdminPassword = (e: FormEvent) => {
        e.preventDefault();
        setAdminAuthError('');

        console.log(ADMIN_PASSWORD);
        

        if (adminPasswordInput.trim() === ADMIN_PASSWORD) {
            setIsAuthorized(true);
            setOpenAdminPasswordModal(false);
        } else {
            setAdminAuthError('Contraseña de administrador incorrecta. Acceso denegado.');
        }
    };

    // Si intenta cancelar o cerrar sin clave, redirigir al login
    const handleCancelAccess = () => {
        router.visit('/login');
    };

    return (
        <div className="relative">
            {/* Modal de verificación de contraseña de desarrollador/administrador */}
            <Modal
                open={openAdminPasswordModal && !isAuthorized}
                onClose={() => {
                    if (!isAuthorized) {
                        handleCancelAccess();
                    }
                }}
                disableEscapeKeyDown
                aria-labelledby="admin-access-modal-title"
                aria-describedby="admin-access-modal-description"
            >
                <Box sx={modalBoxStyle}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 1.5 }}>
                        <Box
                            sx={{
                                width: 52,
                                height: 52,
                                borderRadius: '50%',
                                bgcolor: 'rgba(239, 68, 68, 0.15)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                mb: 0.5,
                            }}
                        >
                            <ShieldAlert className="size-7 text-red-400" />
                        </Box>

                        <Typography id="admin-access-modal-title" variant="h6" sx={{ fontWeight: 800, fontSize: '1.15rem' }}>
                            Acceso Restringido
                        </Typography>

                        <Typography id="admin-access-modal-description" variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.825rem' }}>
                            Esta ruta de registro es de uso exclusivo para el creador / desarrollador de la aplicación. Ingresa tu contraseña maestra para continuar.
                        </Typography>

                        <Box component="form" onSubmit={handleVerifyAdminPassword} sx={{ width: '100%', mt: 1.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ textAlign: 'left' }}>
                                <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.8rem' }}>
                                    Contraseña de Administrador
                                </Typography>
                                <TextField
                                    id="admin-master-password"
                                    type={showAdminPasswordInput ? 'text' : 'password'}
                                    size="small"
                                    required
                                    autoFocus
                                    fullWidth
                                    variant="outlined"
                                    placeholder="Ingresa clave maestra..."
                                    value={adminPasswordInput}
                                    onChange={(e) => {
                                        setAdminPasswordInput(e.target.value);
                                        setAdminAuthError('');
                                    }}
                                    error={!!adminAuthError}
                                    helperText={adminAuthError}
                                    sx={whiteTextFieldSx}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <KeyRound className="size-4 text-gray-500" />
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() => setShowAdminPasswordInput(!showAdminPasswordInput)}
                                                        edge="end"
                                                        size="small"
                                                        sx={{ color: '#475569', p: 0.5 }}
                                                    >
                                                        {showAdminPasswordInput ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            </Box>

                            <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
                                <Button
                                    type="button"
                                    variant="outlined"
                                    fullWidth
                                    onClick={handleCancelAccess}
                                    sx={{
                                        color: 'rgba(255, 255, 255, 0.8)',
                                        borderColor: 'rgba(255, 255, 255, 0.2)',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        borderRadius: 1.5,
                                        '&:hover': {
                                            borderColor: '#FFFFFF',
                                            bgcolor: 'rgba(255, 255, 255, 0.05)',
                                        },
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    sx={{
                                        py: 1,
                                        fontWeight: 700,
                                        borderRadius: 1.5,
                                        textTransform: 'none',
                                        bgcolor: '#00A99D',
                                        boxShadow: '0 4px 14px rgba(0, 169, 157, 0.4)',
                                        '&:hover': {
                                            bgcolor: '#00838F',
                                        },
                                    }}
                                >
                                    Acceder
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Modal>

            {/* Formulario de registro (Protegido por el modal) */}
            <div className={!isAuthorized ? 'blur-md pointer-events-none select-none' : ''}>
                <AuthLayout
                    title="Crear una cuenta"
                    description="Ingresa tus datos para registrarte en el sistema"
                >
                    <Head title="Registro" />
                    <Form
                        {...store.form()}
                        resetOnSuccess={['password', 'password_confirmation']}
                        disableWhileProcessing
                        className="flex flex-col gap-4"
                    >
                        {({ processing, errors }) => (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {/* Nombre completo */}
                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                    <Typography
                                        variant="body2"
                                        sx={{ color: '#FFFFFF', fontWeight: 600, mb: 0.5, fontSize: '0.825rem' }}
                                    >
                                        Nombre completo
                                    </Typography>
                                    <TextField
                                        id="name"
                                        name="name"
                                        type="text"
                                        size="small"
                                        required
                                        autoFocus={isAuthorized}
                                        fullWidth
                                        variant="outlined"
                                        tabIndex={1}
                                        autoComplete="name"
                                        placeholder="Tu nombre completo"
                                        error={!!errors.name}
                                        helperText={errors.name}
                                        sx={whiteTextFieldSx}
                                    />
                                </Box>

                                {/* Correo electrónico */}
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
                                        fullWidth
                                        variant="outlined"
                                        tabIndex={2}
                                        autoComplete="email"
                                        placeholder="correo@ejemplo.com"
                                        error={!!errors.email}
                                        helperText={errors.email}
                                        sx={whiteTextFieldSx}
                                    />
                                </Box>

                                {/* Contraseña */}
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
                                        fullWidth
                                        variant="outlined"
                                        tabIndex={3}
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
                                        Confirmar contraseña
                                    </Typography>
                                    <TextField
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        size="small"
                                        required
                                        fullWidth
                                        variant="outlined"
                                        tabIndex={4}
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

                                {/* Botón de Submit */}
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    fullWidth
                                    disabled={processing || !isAuthorized}
                                    size="medium"
                                    data-test="register-user-button"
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
                                        'Crear cuenta'
                                    )}
                                </Button>

                                <Typography
                                    variant="body2"
                                    align="center"
                                    sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 1, fontWeight: 500, fontSize: '0.825rem' }}
                                >
                                    ¿Ya tienes una cuenta?{' '}
                                    <Link
                                        href={login()}
                                        tabIndex={6}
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
            </div>
        </div>
    );
}
