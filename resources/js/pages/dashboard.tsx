import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import type { DashboardProps } from '@/types/dashboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { TodayMetrics } from '@/components/dashboard/today-metrics';
import { TodayDepartures } from '@/components/dashboard/today-departures';
import { PerformanceChart } from '@/components/dashboard/performance-chart';
import { SellersPerformance } from '@/components/dashboard/sellers-performance';
import { LogoUpdaterCard } from '@/components/dashboard/logo-updater-card';
import { SeatingTitleUpdaterCard } from '@/components/dashboard/seating-title-updater-card';
import { Box, Typography, Grid } from '@mui/material';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

export default function Dashboard({
    todayTours,
    todayMetrics,
    sellersPerformance,
    last7DaysPerformance,
    auth,
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: { xs: 2, md: 3 }, width: '100%' }}>
                <DashboardHeader
                    userName={auth.user.name}
                    todayToursCount={todayTours.length}
                />

                <TodayMetrics metrics={todayMetrics} />

                <Box sx={{ width: '100%' }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Salidas de Hoy
                    </Typography>
                    <TodayDepartures tours={todayTours} />
                </Box>

                <Grid container spacing={3} sx={{ width: '100%', margin: 0 }}>
                    <Grid size={{ xs: 12, lg: 8 }}>
                        <PerformanceChart data={last7DaysPerformance} />
                    </Grid>
                    <Grid size={{ xs: 12, lg: 4 }}>
                        <SellersPerformance sellers={sellersPerformance} />
                    </Grid>
                </Grid>

                <Grid container spacing={3} alignItems="stretch" sx={{ width: '100%', margin: 0 }}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <LogoUpdaterCard />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <SeatingTitleUpdaterCard />
                    </Grid>
                </Grid>
            </Box>
        </AppLayout>
    );
}
