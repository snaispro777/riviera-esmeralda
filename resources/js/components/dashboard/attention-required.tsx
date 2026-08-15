import React from 'react';
import { Link } from '@inertiajs/react';
import {
    Card,
    CardContent,
    CardHeader,
    Typography,
    Box,
    Button,
    Alert,
    AlertTitle,
} from '@mui/material';
import { CheckCircleOutline as CheckCircleIcon } from '@mui/icons-material';
import type { TourSummary } from '@/types/dashboard';

export function AttentionRequired({
    todayTours,
}: {
    todayTours: TourSummary[];
}) {
    const alerts: any[] = [];

    if (todayTours.length === 0) {
        alerts.push({
            id: 'no-today',
            severity: 'error',
            title: 'No hay salidas hoy',
            description: 'No has programado ninguna salida para el día de hoy.',
            actionLabel: 'Crear salida',
            actionHref: '/tours',
        });
    }

    todayTours.forEach((tour) => {
        const occupancy = (tour.reservedSeatsCount / tour.capacity) * 100;

        if (occupancy < 40) {
            alerts.push({
                id: `low-occ-${tour.id}`,
                severity: 'warning',
                title: `Baja ocupación: Salida ${tour.departureTime}`,
                description: `La salida de hoy tiene solo un ${occupancy.toFixed(0)}% de asientos ocupados.`,
                actionLabel: 'Gestionar',
                actionHref: `/tours/${tour.id}/edit`,
            });
        }
    });

    if (alerts.length === 0) {
        return (
            <Card variant="outlined" sx={{ borderRadius: 2 }}>
                <CardHeader
                    title={
                        <Typography variant="subtitle1" fontWeight="bold">
                            Atención Requerida
                        </Typography>
                    }
                />
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, pt: 0 }}>
                    <CheckCircleIcon color="success" sx={{ fontSize: 32 }} />
                    <Typography variant="body2" color="text.secondary">
                        No hay tareas pendientes que requieran tu atención inmediata.
                    </Typography>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardHeader
                title={
                    <Typography variant="subtitle1" fontWeight="bold">
                        Atención Requerida
                    </Typography>
                }
            />
            <CardContent sx={{ pt: 0 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {alerts.map((alert) => (
                        <Alert
                            key={alert.id}
                            severity={alert.severity}
                            variant="outlined"
                            action={
                                <Button
                                    component={Link as any}
                                    href={alert.actionHref}
                                    color="inherit"
                                    size="small"
                                    sx={{ textTransform: 'none', fontWeight: 'bold' }}
                                >
                                    {alert.actionLabel}
                                </Button>
                            }
                        >
                            <AlertTitle>{alert.title}</AlertTitle>
                            <Typography variant="caption" color="text.secondary" display="block">
                                {alert.description}
                            </Typography>
                        </Alert>
                    ))}
                </Box>
            </CardContent>
        </Card>
    );
}
