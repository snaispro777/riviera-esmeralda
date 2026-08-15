import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <AppLogoIcon className="size-10 fill-current text-white dark:text-black" />
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5  leading-tight font-semibold">
                    Riviera Esmeralda
                </span>
            </div>
        </>
    );
}
