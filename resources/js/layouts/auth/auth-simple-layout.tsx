import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const backgroundImageUrl = '/img/login-bg.jpg';

    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden p-6 md:p-10">
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url('${backgroundImageUrl}')`,
                    backgroundAttachment: 'fixed',
                }}
            />

            {/* Dark transparent overlay over background photo (without blur) */}
            <div className="absolute inset-0 bg-black/45" />

            <div className="relative z-10 w-full max-w-md">
                <div className="flex flex-col gap-6 rounded-lg border border-white/15 bg-slate-950/30 p-8 shadow-2xl backdrop-blur-sm">
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col items-center gap-3">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-2 font-medium transition-transform hover:scale-105"
                            >
                                <div className="flex h-25 w-30 items-center justify-center">
                                    <AppLogoIcon className="fill-cyan-400 text-cyan-400" />
                                </div>
                                <span className="sr-only">{title}</span>
                            </Link>

                            <div className="space-y-1 text-center">
                                <h1 className="text-2xl font-black tracking-tight text-cyan-400 drop-shadow-md">
                                    Riviera Esmeralda
                                </h1>
                                <h2 className="text-base font-bold text-white">{title}</h2>
                                <p className="text-xs text-slate-300">
                                    {description}
                                </p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
