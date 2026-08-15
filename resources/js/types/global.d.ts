import type { Auth } from '@/types/auth';
import type { Config, RouteName } from 'ziggy-js';

declare global {
    function route(): string;
    function route(name: RouteName, params?: any, absolute?: boolean, config?: Config): string;
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
