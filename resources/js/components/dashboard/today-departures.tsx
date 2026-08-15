import React from 'react';
import { Link } from '@inertiajs/react';
import {
    Card,
    CardContent,
    CardHeader,
    Typography,
    Button,
    Box,
    Grid,
    LinearProgress,
    Chip,
} from '@mui/material';
import {
    AccessTime as ClockIcon,
    ArrowForward as ArrowRightIcon,
    DirectionsBus as BusIcon,
    Add as AddIcon,
} from '@mui/icons-material';
import type { TourSummary } from '@/types/dashboard';

export function TodayDepartures({ tours }: { tours: TourSummary[] }) {
    if (tours.length === 0) {
        return (
            <Card variant="outlined" sx={{ borderRadius: 2, width: '100%' }}>
                <CardContent sx={{ p: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                    <BusIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
                    <Typography color="text.secondary" variant="body1" fontWeight="medium">
                        No hay salidas programadas para hoy
                    </Typography>
                    <Button
                        component={Link as any}
                        href="/tours"
                        variant="outlined"
                        color="primary"
                        startIcon={<AddIcon />}
                        sx={{ mt: 1, textTransform: 'none', borderRadius: 2 }}
                    >
                        Crear Salida
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Grid container spacing={3} sx={{ width: '100%', margin: 0 }}>
            {tours.map((tour) => (
                <Grid size={{ xs: 12, md: tours.length === 1 ? 12 : 6 }} key={tour.id}>
                    <TourCard tour={tour} />
                </Grid>
            ))}
        </Grid>
    );
}

function TourCard({ tour }: { tour: TourSummary }) {
    const occupancyRate = (tour.reservedSeatsCount / tour.capacity) * 100;

    let chipColor: 'primary' | 'warning' | 'error' | 'success' = 'primary';
    let chipLabel = 'Próxima';

    if (occupancyRate >= 100) {
        chipColor = 'error';
        chipLabel = 'Completo';
    } else if (occupancyRate >= 70) {
        chipColor = 'success';
        chipLabel = 'Alta Ocupación';
    }

    return (
        <Card variant="outlined" sx={{ borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <Box>
                <CardHeader
                    avatar={<ClockIcon color="primary" />}
                    title={
                        <Typography variant="h6" fontWeight="bold">
                            Salida {tour.departureTime}
                        </Typography>
                    }
                    subheader="Circuito Tacna Ciudad"
                    action={
                        <Chip
                            label={chipLabel}
                            color={chipColor}
                            size="small"
                            sx={{ fontWeight: 'bold' }}
                        />
                    }
                    sx={{ pb: 1 }}
                />

                <CardContent sx={{ pt: 1 }}>
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid size={3}>
                            <Typography variant="caption" color="text.secondary">
                                Reservaciones
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold">
                                {tour.reservationsCount}
                            </Typography>
                        </Grid>
                        <Grid size={3}>
                            <Typography variant="caption" color="text.secondary">
                                Asientos
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold">
                                {tour.reservedSeatsCount} / {tour.capacity}
                            </Typography>
                        </Grid>
                        <Grid size={3}>
                            <Typography variant="caption" color="text.secondary">
                                Recaudado
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
                                S/ {tour.totalAmount.toLocaleString()}
                            </Typography>
                        </Grid>
                        <Grid size={3} textAlign="right">
                            <Typography variant="caption" color="text.secondary">
                                Ocupación
                            </Typography>
                            <Typography variant="subtitle1" fontWeight="bold">
                                {occupancyRate.toFixed(0)}%
                            </Typography>
                        </Grid>
                    </Grid>

                    <Box sx={{ mt: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                                Progreso de ocupación
                            </Typography>
                            <Typography variant="caption" fontWeight="medium">
                                {tour.capacity - tour.reservedSeatsCount} asientos libres
                            </Typography>
                        </Box>
                        <LinearProgress
                            variant="determinate"
                            value={occupancyRate}
                            color={occupancyRate >= 90 ? 'error' : occupancyRate >= 60 ? 'warning' : 'success'}
                            sx={{ height: 6, borderRadius: 3 }}
                        />
                    </Box>
                </CardContent>
            </Box>

            <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                    component={Link as any}
                    href={`/tours/${tour.id}/edit`}
                    variant="contained"
                    color="primary"
                    size="small"
                    endIcon={<ArrowRightIcon />}
                    sx={{ textTransform: 'none', borderRadius: 1.5, fontWeight: 'bold' }}
                >
                    Gestionar Salida
                </Button>
            </Box>
        </Card>
    );
}
