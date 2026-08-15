import React from 'react';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';
import {
    AccountBalanceWallet as WalletIcon,
    AccountBalance as BankIcon,
    DirectionsBus as BusIcon,
    CalendarMonth as CalendarIcon,
    TrendingUp as TrendingUpIcon,
    TrendingDown as TrendingDownIcon,
    ConfirmationNumber as TicketIcon,
    MonetizationOn as MoneyIcon,
} from '@mui/icons-material';
import type { MetricData } from '@/types/dashboard';

interface MetricCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
    footerNode?: React.ReactNode;
}

function MetricCard({
    title,
    value,
    subValue,
    icon: Icon,
    iconColor,
    iconBg,
    footerNode,
}: MetricCardProps) {
    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: 1.5,
                bgcolor: 'background.paper',
                boxShadow: '0 1px 3px 0 rgba(0,0,0,0.04)',
                transition: 'all 0.2s ease-in-out',
                borderColor: 'divider',
                '&:hover': {
                    boxShadow: '0 4px 14px 0 rgba(0, 151, 167, 0.1)',
                    borderColor: 'rgba(0, 151, 167, 0.3)',
                    transform: 'translateY(-1px)',
                },
            }}
        >
            <CardContent
                sx={{
                    p: 2,
                    py: 1.75,
                    '&:last-child': { pb: 1.75 },
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 1,
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: 0.6,
                                color: 'text.secondary',
                                fontSize: '0.68rem',
                                display: 'block',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                        >
                            {title}
                        </Typography>
                        <Typography
                            variant="h5"
                            sx={{
                                mt: 0.25,
                                fontWeight: 800,
                                color: 'text.primary',
                                fontSize: { xs: '1.25rem', sm: '1.4rem' },
                                lineHeight: 1.2,
                            }}
                        >
                            {value}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            bgcolor: iconBg,
                            color: iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <Icon sx={{ fontSize: 22 }} />
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                    {subValue && (
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.72rem' }}>
                            {subValue}
                        </Typography>
                    )}
                </Box>

                {footerNode && (
                    <Box
                        sx={{
                            pt: 1,
                            mt: 0.25,
                            borderTop: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.75,
                            fontSize: '0.73rem',
                        }}
                    >
                        {footerNode}
                    </Box>
                )}
            </CardContent>
        </Card>
    );
}

export function TodayMetrics({ metrics }: { metrics: MetricData }) {
    const formatCurrency = (val: number) =>
        val.toLocaleString('es-PE', {
            style: 'currency',
            currency: 'PEN',
            minimumFractionDigits: 2,
        });

    const freeSeats = metrics.totalCapacity - metrics.totalReservedSeats;
    const diff = metrics.revenueDiff || 0;
    const isPositiveDiff = diff >= 0;

    return (
        <Grid container spacing={3} sx={{ width: '100%', margin: 0 }} gridColumn="auto">
            {/* Card 1: Ingresos de Hoy */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                    title="Ingresos de Hoy"
                    value={formatCurrency(metrics.totalRevenue)}
                    subValue={`${metrics.totalReservedSeats} pasajes vendidos hoy`}
                    icon={WalletIcon}
                    iconColor="#00A99D"
                    iconBg="rgba(0, 169, 157, 0.1)"
                    footerNode={
                        <>
                            {isPositiveDiff ? (
                                <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
                            ) : (
                                <TrendingDownIcon sx={{ fontSize: 16, color: 'error.main' }} />
                            )}
                            <Typography
                                variant="caption"
                                sx={{
                                    fontWeight: 'bold',
                                    color: isPositiveDiff ? 'success.main' : 'error.main',
                                }}
                            >
                                {isPositiveDiff ? '+' : ''}
                                {diff.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' })}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                vs semana previa
                            </Typography>
                        </>
                    }
                />
            </Grid>

            {/* Card 2: Ganancia Empresa Hoy */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                    title="Ganancia Empresa Hoy"
                    value={formatCurrency(metrics.companyRetention || 0)}
                    subValue="Ganancia neta libre para la empresa"
                    icon={BankIcon}
                    iconColor="#7c3aed"
                    iconBg="rgba(124, 58, 237, 0.1)"
                    footerNode={
                        <>
                            <MoneyIcon sx={{ fontSize: 16, color: '#7c3aed' }} />
                            <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#7c3aed' }}>
                                {formatCurrency(metrics.sellerEarnings || 0)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                en comisiones hoy
                            </Typography>
                        </>
                    }
                />
            </Grid>

            {/* Card 3: Ocupación de Asientos */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                    title="Ocupación de Asientos"
                    value={`${metrics.occupancyRate.toFixed(1)}%`}
                    subValue={`${metrics.totalReservedSeats} de ${metrics.totalCapacity} asientos ocupados`}
                    icon={BusIcon}
                    iconColor="#0284c7"
                    iconBg="rgba(2, 132, 199, 0.1)"
                    footerNode={
                        <>
                            <TicketIcon sx={{ fontSize: 16, color: '#0284c7' }} />
                            <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#0284c7' }}>
                                {freeSeats} asientos
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                libres hoy
                            </Typography>
                        </>
                    }
                />
            </Grid>

            {/* Card 4: Ingresos del Mes */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <MetricCard
                    title="Ingresos del Mes"
                    value={formatCurrency(metrics.monthRevenue || 0)}
                    subValue={`${metrics.monthToursCount || 0} salidas este mes`}
                    icon={CalendarIcon}
                    iconColor="#d97706"
                    iconBg="rgba(217, 119, 6, 0.1)"
                    footerNode={
                        <>
                            <TrendingUpIcon sx={{ fontSize: 16, color: '#d97706' }} />
                            <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#d97706' }}>
                                {formatCurrency(metrics.monthCompanyRetention || 0)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                ganancia neta mes
                            </Typography>
                        </>
                    }
                />
            </Grid>
        </Grid>
    );
}
