import { usePage } from '@inertiajs/react';
import type { ImgHTMLAttributes } from 'react';
import { getLogoSrc } from '@/lib/logo';
import { log } from 'console';

export default function AppLogoIcon(props: ImgHTMLAttributes<HTMLImageElement>) {
    const { logoFile, logoVersion } = usePage().props as {
        logoFile?: string | null;
        logoVersion?: string | null;
    };    

    return (
        <img
            {...props}
            src={getLogoSrc(logoFile ?? './logo.jpeg', logoVersion)}
            alt={props.alt ?? 'app logo'}
         
        />
    );
}
