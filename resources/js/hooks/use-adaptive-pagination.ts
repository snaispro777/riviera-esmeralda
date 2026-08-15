import { useEffect, useState } from 'react';

/**
 * Hook personalizado para calcular paginación adaptativa
 * Calcula automáticamente cuántos registros deben mostrarse basándose en:
 * - Altura disponible de la ventana
 * - Altura de cada fila de la tabla
 * - Márgenes y espacios
 *
 * @param rowHeightPx - Altura aproximada de cada fila en pixels (default 60)
 * @param headerFooterHeightPx - Altura del header, footer y controles (default 250)
 * @param minRecords - Mínimo de registros a mostrar (default 5)
 * @param maxRecords - Máximo de registros a mostrar (default 50)
 * @returns Número de registros que deben traerse
 */
export const useAdaptivePagination = (
    rowHeightPx: number = 60,
    headerFooterHeightPx: number = 250,
    minRecords: number = 5,
    maxRecords: number = 50,
): number => {
    const [recordsPerPage, setRecordsPerPage] = useState<number>(minRecords);

    useEffect(() => {
        const calculateRecordsPerPage = () => {
            // Obtener altura disponible
            const availableHeight = window.innerHeight - headerFooterHeightPx;

            // Calcular cuántos registros caben
            const calculatedRecords = Math.floor(availableHeight / rowHeightPx);

            // Aplicar límites
            const records = Math.max(
                minRecords,
                Math.min(calculatedRecords, maxRecords),
            );

            setRecordsPerPage(records);
        };

        // Calcular al montar el componente
        calculateRecordsPerPage();

        // Recalcular al redimensionar la ventana
        window.addEventListener('resize', calculateRecordsPerPage);

        return () => {
            window.removeEventListener('resize', calculateRecordsPerPage);
        };
    }, [rowHeightPx, headerFooterHeightPx, minRecords, maxRecords]);

    return recordsPerPage;
};

/**
 * Hook para obtener las dimensiones dinámicas de una tabla
 * Útil para calcular la altura disponible en tiempo real
 */
export const useTableDimensions = () => {
    const [dimensions, setDimensions] = useState({
        windowHeight: typeof window !== 'undefined' ? window.innerHeight : 0,
        headerHeight: 0,
        footerHeight: 0,
    });

    useEffect(() => {
        const handleResize = () => {
            setDimensions({
                windowHeight: window.innerHeight,
                headerHeight: dimensions.headerHeight,
                footerHeight: dimensions.footerHeight,
            });
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [dimensions.headerHeight, dimensions.footerHeight]);

    return dimensions;
};

