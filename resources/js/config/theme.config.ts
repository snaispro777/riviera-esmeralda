import { createTheme } from '@mui/material';
import type { ThemeOptions } from '@mui/material';
import { esES } from '@mui/material/locale';
import Swal from 'sweetalert2';

// ============================================
// DEFINICIÓN DE COLORES
// ============================================

const COLORS = {
    primary: {
        main: '#0097A7',
        light: '#26C6DA',
        dark: '#00838F',
        contrastText: '#ffffff',
    },
    secondary: {
        main: '#FF6F00',
        light: '#FFB74D',
        dark: '#E65100',
        contrastText: '#ffffff',
    },
    success: {
        main: '#4CAF50',
        light: '#81C784',
        dark: '#388E3C',
        contrastText: '#ffffff',
    },
    warning: {
        main: '#FBC02D',
        light: '#FFD54F',
        dark: '#F57F17',
        contrastText: '#ffffff',
    },
    error: {
        main: '#F44336',
        light: '#EF5350',
        dark: '#D32F2F',
        contrastText: '#ffffff',
    },
    info: {
        main: '#00BCD4',
        light: '#4DD0E1',
        dark: '#0097A7',
        contrastText: '#ffffff',
    },
    light: {
        background: {
            default: '#F5F5F5',
            paper: '#FFFFFF',
        },
        text: {
            primary: '#212121',
            secondary: '#757575',
        },
    },
    dark: {
        background: {
            default: '#121212',
            paper: '#1E1E1E',
        },
        text: {
            primary: '#FFFFFF',
            secondary: '#BDBDBD',
        },
    },
};

// ============================================
// EXPORTAR COLORES PARA ACCESO DIRECTO
// ============================================

export const { primary, secondary, success, warning, error, info } = COLORS;

// ============================================
// CREAR TEMA COMPLETO
// ============================================

export const createAppTheme = (isDarkMode: boolean) => {
    const palette = isDarkMode ? COLORS.dark : COLORS.light;

    const themeConfig: ThemeOptions = {
        palette: {
            mode: isDarkMode ? 'dark' : 'light',
            primary: COLORS.primary,
            secondary: COLORS.secondary,
            success: COLORS.success,
            warning: COLORS.warning,
            error: COLORS.error,
            info: COLORS.info,
            background: {
                default: palette.background.default,
                paper: palette.background.paper,
            },
            text: {
                primary: palette.text.primary,
                secondary: palette.text.secondary,
            },
        },
        typography: {
            fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
            h1: {
                fontWeight: 600,
                letterSpacing: '-0.5px',
            },
            h2: {
                fontWeight: 600,
            },
            h3: {
                fontWeight: 600,
            },
            button: {
                textTransform: 'none',
                fontWeight: 500,
            },
        },
        shape: {
            borderRadius: 6,
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 6,
                        transition: 'all 0.3s ease',
                    },
                    contained: {
                        boxShadow: '0 2px 8px rgba(0, 151, 167, 0.15)',
                        '&:hover': {
                            boxShadow: '0 4px 12px rgba(0, 151, 167, 0.3)',
                        },
                    },
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        borderRadius: 6,
                        boxShadow: isDarkMode
                            ? '0 1px 4px rgba(0, 0, 0, 0.3)'
                            : '0 1px 4px rgba(0, 0, 0, 0.08)',
                        '&:hover': {
                            boxShadow: isDarkMode
                                ? '0 2px 8px rgba(0, 0, 0, 0.5)'
                                : '0 2px 8px rgba(0, 0, 0, 0.12)',
                        },
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        borderRadius: 6,
                    },
                },
            },
            MuiTextField: {
                defaultProps: {
                    variant: 'outlined',
                },
                styleOverrides: {
                    root: isDarkMode && {
                        '& .MuiInputBase-input': {
                            color: '#FFFFFF',
                        },
                    },
                },
            },
            MuiAppBar: {
                styleOverrides: {
                    root: {
                        backgroundColor: isDarkMode ? COLORS.dark.background.paper : COLORS.light.background.paper,
                        color: isDarkMode ? COLORS.dark.text.primary : COLORS.light.text.primary,
                    },
                },
            },
            MuiPaper: {
                styleOverrides: {
                    root: {
                        borderRadius: 6,
                        backgroundImage: 'none',
                    },
                },
            },
            MuiTable: {
                styleOverrides: {
                    root: {
                        backgroundColor: isDarkMode ? COLORS.dark.background.paper : COLORS.light.background.paper,
                    },
                },
            },
            MuiTableHead: {
                styleOverrides: {
                    root: {
                        backgroundColor: isDarkMode ? '#262626' : '#F5F5F5',
                    },
                },
            },
        },
    };

    return createTheme(themeConfig, esES);
};

// ============================================
// CONFIGURACIÓN SWEETALERT2
// ============================================

export const SWEETALERT_CONFIG = {
    confirmButtonColor: COLORS.primary.main,
    cancelButtonColor: COLORS.error.main,
    denyButtonColor: COLORS.secondary.main,
    confirmButtonText: 'Confirmar',
    cancelButtonText: 'Cancelar',
    allowOutsideClick: false,
    allowEscapeKey: false,
};

/**
 * SVG Icons para SweetAlert2 buttons
 */
const ICONS = {
    checkmark: `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="display: inline-block; margin-right: 8px; vertical-align: middle;">
            <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
    `,
    close: `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="display: inline-block; margin-right: 8px; vertical-align: middle;">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    `,
    info: `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="display: inline-block; margin-right: 8px; vertical-align: middle;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="16"></line>
            <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
    `,
};

/**
 * Configura SweetAlert2 globalmente con iconos en los botones
 */
export const configureSweetAlert2 = () => {
    Swal.mixin({
        ...SWEETALERT_CONFIG,
        didOpen: (modal: HTMLElement) => {
            // Agregar iconos a los botones automáticamente
            const confirmBtn = modal.querySelector('.swal2-confirm') as HTMLElement;
            const cancelBtn = modal.querySelector('.swal2-cancel') as HTMLElement;
            const denyBtn = modal.querySelector('.swal2-deny') as HTMLElement;

            if (confirmBtn && confirmBtn.textContent && !confirmBtn.innerHTML.includes('svg')) {
                const text = confirmBtn.textContent.trim();
                confirmBtn.innerHTML = `${ICONS.checkmark} ${text}`;
            }

            if (cancelBtn && cancelBtn.textContent && !cancelBtn.innerHTML.includes('svg')) {
                const text = cancelBtn.textContent.trim();
                cancelBtn.innerHTML = `${ICONS.close} ${text}`;
            }

            if (denyBtn && denyBtn.textContent && !denyBtn.innerHTML.includes('svg')) {
                const text = denyBtn.textContent.trim();
                denyBtn.innerHTML = `${ICONS.info} ${text}`;
            }
        },
    });
};




