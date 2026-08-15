import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { html2canvas } from 'html2canvas-pro';
import { Employee } from '@/types';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export const formatearFechaAEspaniol = (fecha: string): string => {
    const date = new Date(fecha);
    const meses = [
        'Enero',
        'Febrero',
        'Marzo',
        'Abril',
        'Mayo',
        'Junio',
        'Julio',
        'Agosto',
        'Septiembre',
        'Octubre',
        'Noviembre',
        'Diciembre',
    ];
    const dia = date.getDate();
    const mes = meses[date.getMonth()];

    return `${dia} de ${mes}`;
};

export const formatearHoraA12 = (
    timeString: string | undefined | null,
): string => {
    if (!timeString) {
        return '--:-- --';
    }

    const [horasInput, minutosInput] = timeString.split(':').map(Number);
    const periodo = horasInput >= 12 ? 'PM' : 'AM';

    let horas = horasInput % 12;
    horas = horas ? horas : 12;

    const horasStr = String(horas).padStart(2, '0');
    const minutosStr = String(minutosInput).padStart(2, '0');

    return `${horasStr}:${minutosStr} ${periodo}`;
};

const exportAsImage = async (element: HTMLElement, imageFileName: string) => {
    const html = document.getElementsByTagName('html')[0];
    const body = document.getElementsByTagName('body')[0];
    let htmlWidth = html.clientWidth;
    let bodyWidth = body.clientWidth;

    const newWidth = element.scrollWidth - element.clientWidth;

    if (newWidth > element.clientWidth) {
        htmlWidth += newWidth;
        bodyWidth += newWidth;
    }

    html.style.width = htmlWidth + 'px';
    body.style.width = bodyWidth + 'px';

    // CONFIGURACIÓN DE ALTA CALIDAD PARA HTML2CANVAS
    const canvas = await html2canvas(element, {
        scale: 3, // Multiplica por 3 la resolución interna (Sube la densidad de píxeles)
        useCORS: true, // Evita problemas si el servidor de imágenes (SVG, Avatars) es externo
        logging: false, // Desactiva logs innecesarios en la consola
        allowTaint: true, // Permite capturar componentes que contienen imágenes cross-origin
        backgroundColor: '#FFFFFF', // Asegura un fondo blanco sólido para la imagen exportada
    });

    // Cambiamos a 'image/jpeg' o mantenemos 'image/png' con calidad 1.0 (máxima)
    const image = canvas.toDataURL('image/jpeg', 1.0);

    downloadImage(image, imageFileName);

    html.style.width = '';
    body.style.width = '';
};

const downloadImage = (blob: string, fileName: string) => {
    const fakeLink = window.document.createElement('a');
    fakeLink.style.display = 'none';
    fakeLink.download = fileName;
    fakeLink.href = blob;

    document.body.appendChild(fakeLink);
    fakeLink.click();
    document.body.removeChild(fakeLink);
    fakeLink.remove();
};
export const getInitials = (seller?: Employee): string => {
    if (!seller) {
return '';
}

    const first = seller.firstName?.charAt(0) || '';
    const last = seller.lastName?.charAt(0) || '';

    return `${first}${last}`.toUpperCase();
};
export default exportAsImage;