import React from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    Typography,
    Box,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
} from '@mui/material';
import {
    Star as StarIcon,
    Timeline as TimelineIcon,
    TrendingUp as TrendingUpIcon,
    EventAvailable as EventIcon,
} from '@mui/icons-material';
import type { TourSummary, MetricData } from '@/types/dashboard';

interface QuickStatsProps {
    todayTours: TourSummary[];
    metrics: MetricData;
}

export function QuickStats({ todayTours, metrics }: QuickStatsProps) {
    const mostPopularTour = [...todayTours].sort(
        (a, b) => b.reservedSeatsCount / b.capacity - a.reservedSeatsCount / a.capacity,
    )[0];

    const isRevenueUp = (metrics.revenueDiff ?? 0) >= 0;

    return (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardHeader
                title={
                    <Typography variant="subtitle1" fontWeight="bold">
                        Resumen del Día
                    </Typography>
                }
            />
            <CardContent sx={{ pt: 0, pb: '16px !important' }}>
                <List disablePadding>
                    {mostPopularTour && (
                        <ListItem disableGutters>
                            <ListItemIcon sx={{ minWidth: 36 }}>
                                <TrendingUpIcon color="primary" fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                                primary="Más Popular"
                                secondary={`${mostPopularTour.departureTime} - ${((mostPopularTour.reservedSeatsCount / mostPopularTour.capacity) * 100).toFixed(0)}% ocupación`}
                                primaryTypographyProps={{ variant: 'body2', fontWeight: 'medium' }}
                                secondaryTypographyProps={{ variant: 'caption' }}
                            />
                        </ListItem>
                    )}

                    <ListItem disableGutters>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                            <EventIcon color="primary" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                            primary="Tours Programados"
                            secondary={`${todayTours.length} salidas para hoy`}
                            primaryTypographyProps={{ variant: 'body2', fontWeight: 'medium' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                        />
                    </ListItem>

                    <ListItem disableGutters>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                            <StarIcon sx={{ color: '#FFD700' }} fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                            primary="Eficiencia"
                            secondary={`${metrics.occupancyRate.toFixed(1)}% de ocupación global`}
                            primaryTypographyProps={{ variant: 'body2', fontWeight: 'medium' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                        />
                    </ListItem>
                </List>

                <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.main', borderRadius: 2, color: 'white' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <TimelineIcon fontSize="small" />
                        <Typography variant="caption" fontWeight="bold">
                            TENDENCIA
                        </Typography>
                    </Box>
                    <Typography variant="body2">
                        {isRevenueUp
                            ? 'Los ingresos han aumentado respecto a la semana pasada.'
                            : 'Los ingresos han disminuido esta semana.'}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
}
