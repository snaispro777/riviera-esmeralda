import React from 'react';
import { Card, CardContent, CardHeader, Typography, Box, Divider } from '@mui/material';
import {
    InfoOutlined as InfoIcon,
    LightbulbOutlined as LightbulbIcon,
    TipsAndUpdatesOutlined as TipsIcon,
} from '@mui/icons-material';
import type { MonthSummary } from '@/types/dashboard';

export function MonthlyInsight({ monthMetrics }: { monthMetrics: MonthSummary }) {
    return (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LightbulbIcon sx={{ color: '#ffc107', fontSize: 20 }} />
                        <Typography variant="subtitle1" fontWeight="bold">
                            Insight Mensual
                        </Typography>
                    </Box>
                }
            />
            <CardContent sx={{ pt: 0, pb: '16px !important' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                        <Box
                            sx={{
                                mt: 0.5,
                                display: 'flex',
                                p: 0.5,
                                borderRadius: 1,
                                bgcolor: 'rgba(0, 169, 157, 0.1)',
                                color: '#00A99D',
                            }}
                        >
                            <TipsIcon fontSize="small" />
                        </Box>
                        <Box>
                            <Typography variant="body2" fontWeight="bold">
                                Rendimiento del Mes
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                En lo que va del mes, has gestionado {monthMetrics.toursCount} tours con una ocupación promedio del {monthMetrics.averageOccupancy.toFixed(1)}%.
                            </Typography>
                        </Box>
                    </Box>

                    <Divider sx={{ borderStyle: 'dashed' }} />

                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                        <Box
                            sx={{
                                mt: 0.5,
                                display: 'flex',
                                p: 0.5,
                                borderRadius: 1,
                                bgcolor: 'rgba(25, 118, 210, 0.1)',
                                color: 'primary.main',
                            }}
                        >
                            <InfoIcon fontSize="small" />
                        </Box>
                        <Box>
                            <Typography variant="body2" fontWeight="bold">
                                Meta de Recaudación
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                La recaudación total del mes es de S/ {monthMetrics.totalRevenue.toLocaleString()}. ¡Sigue así para superar los resultados del mes pasado!
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}
