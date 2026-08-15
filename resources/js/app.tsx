import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { PropsWithChildren } from 'react';
import { createRoot } from 'react-dom/client';
import { TooltipProvider } from '@/components/ui/tooltip';
import { NotificationProvider } from '@/components/ui/notification';
import '../css/app.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { ThemeProvider } from '@mui/material';
import { esES as esESDate } from '@mui/x-date-pickers/locales';
import { esES as esESMui } from '@mui/material/locale';
import { initializeTheme, useAppearance } from '@/hooks/use-appearance';
import { createAppTheme, configureSweetAlert2 } from '@/config/theme.config';
import 'dayjs/locale/es';

// Configurar SweetAlert2 globalmente con iconos
configureSweetAlert2();

initializeTheme();

function AppProviders({ children }: PropsWithChildren) {
    const { resolvedAppearance } = useAppearance();
    const isDarkMode = resolvedAppearance === 'dark';
    const theme = createAppTheme(isDarkMode);

    return (
        <NotificationProvider>
            <LocalizationProvider
                dateAdapter={AdapterDayjs}
                adapterLocale={'es'}
                localeText={esESDate.components.MuiLocalizationProvider.defaultProps.localeText}
            >
                <ThemeProvider theme={theme}>
                    <TooltipProvider delayDuration={0}>
                        {children}
                    </TooltipProvider>
                </ThemeProvider>
            </LocalizationProvider>
        </NotificationProvider>
    );
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ) as any,
    setup({ el, App, props }) {
        // Obtener el root almacenado en el elemento o crear uno nuevo
        const rootElement = el as any;
        let root = rootElement._reactRoot;

        if (!root) {
            root = createRoot(el);
            rootElement._reactRoot = root;
        }

        root.render(
            <AppProviders>
                <App {...props} />
            </AppProviders>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

