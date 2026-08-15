import React, { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableContainer,
    Chip,
    LinearProgress,
    Tabs,
    Tab,
    Button,
    Paper,
    Divider,
    ToggleButtonGroup,
    ToggleButton,
    Stack,
} from '@mui/material';
import {
    TrendingUp,
    Users,
    Bus,
    ReceiptText,
    Award,
    Printer,
    UserCheck,
    BarChart3,
    Compass,
    Calendar,
    History,
    Clock,
    Filter,
    Building2,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reportes',
        href: '/reports',
    },
];

interface MetricPeriod {
    revenue: number;
    reservations: number;
    seatsSold: number;
    tours: number;
    tickets?: number;
    avgPrice?: number;
    occupancy?: number;
}

interface ReportKpis {
    currentMonth: MetricPeriod;
    allTime: MetricPeriod;
    today: MetricPeriod;
}

interface MonthlyData {
    month: string;
    revenue: number;
    tours: number;
    reservations: number;
}

interface SellerRanking {
    id: number;
    name: string;
    dni: string;
    phone: string;
    reservationsCount: number;
    seatsSold: number;
    totalRevenue: number;
}

interface StaffRanking {
    id: number;
    name: string;
    toursCount: number;
    passengersCount: number;
}

interface TopCustomer {
    dni: string;
    name: string;
    phone: string;
    reservationsCount: number;
    totalSpent: number;
}

interface ReportsPageProps {
    periodLabel: string;
    kpis: ReportKpis;
    monthlyRevenue: MonthlyData[];
    sellersRanking: SellerRanking[];
    driversRanking: StaffRanking[];
    guidersRanking: StaffRanking[];
    topCustomers: TopCustomer[];
}

/* Componente 1: Evolución Mensual */
function MonthlySection({ monthlyRevenue, maxMonthlyRevenue }: { monthlyRevenue: MonthlyData[]; maxMonthlyRevenue: number }) {
    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                Facturación y Ocupación Mensual (Últimos 6 Meses)
            </Typography>

            <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', borderColor: 'divider' }}>
                <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC') }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Mes</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Tours Programados</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Reservas Atendidas</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Proporción de Ingresos</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Ingreso Total (S/)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {monthlyRevenue.map((row, idx) => {
                                const percent = Math.round((row.revenue / maxMonthlyRevenue) * 100);
                                return (
                                    <TableRow key={idx} hover sx={{ '&:hover': { bgcolor: 'rgba(0, 151, 167, 0.02)' } }}>
                                        <TableCell sx={{ fontWeight: 600 }}>{row.month}</TableCell>
                                        <TableCell align="center">
                                            <Chip label={`${row.tours} salidas`} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: '0.75rem' }} />
                                        </TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 500 }}>{row.reservations} reservas</TableCell>
                                        <TableCell sx={{ minWidth: 160 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={percent}
                                                    color="primary"
                                                    sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                                                />
                                                <Typography variant="caption" sx={{ fontWeight: 700, minWidth: 35, textAlign: 'right' }}>
                                                    {percent}%
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 800, color: 'primary.dark' }}>
                                            S/ {row.revenue.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
}

/* Componente 2: Rendimiento de Vendedores */
function SellersSection({ sellersRanking }: { sellersRanking: SellerRanking[] }) {
    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                Ranking de la Fuerza de Ventas (Acumulado Histórico)
            </Typography>

            <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', borderColor: 'divider' }}>
                <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC') }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Pos.</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Vendedor</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>DNI / Teléfono</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Reservas Generadas</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Asientos Vendidos</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Total Recaudado (S/)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sellersRanking && sellersRanking.length > 0 ? (
                                sellersRanking.map((seller, index) => (
                                    <TableRow key={seller.id} hover sx={{ '&:hover': { bgcolor: 'rgba(0, 151, 167, 0.02)' } }}>
                                        <TableCell sx={{ fontWeight: 700, color: index === 0 ? 'warning.main' : 'text.secondary' }}>
                                            #{index + 1}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{seller.name}</TableCell>
                                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
                                            {seller.dni || 'N/A'} &nbsp;|&nbsp; {seller.phone || 'N/A'}
                                        </TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 600 }}>{seller.reservationsCount}</TableCell>
                                        <TableCell align="center">
                                            <Chip label={`${seller.seatsSold} pasajes`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 800, color: 'primary.dark' }}>
                                            S/ {seller.totalRevenue.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        No hay datos de vendedores registrados aún.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
}

/* Componente 3: Choferes y Guías */
function StaffSection({ driversRanking, guidersRanking }: { driversRanking: StaffRanking[]; guidersRanking: StaffRanking[] }) {
    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            <Grid container spacing={3}>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                        Operatividad de Choferes (Salidas Asignadas)
                    </Typography>
                    <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', borderColor: 'divider' }}>
                        <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                            <Table sx={{ minWidth: 450 }}>
                                <TableHead sx={{ bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC') }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Chofer</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Tours Conducidos</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Pasajeros Trasladados</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {driversRanking && driversRanking.length > 0 ? (
                                        driversRanking.map((driver) => (
                                            <TableRow key={driver.id} hover>
                                                <TableCell sx={{ fontWeight: 600 }}>{driver.name}</TableCell>
                                                <TableCell align="center">{driver.toursCount} viajes</TableCell>
                                                <TableCell align="center">
                                                    <Chip label={`${driver.passengersCount} personas`} size="small" color="info" variant="outlined" sx={{ fontWeight: 600 }} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                No hay choferes asignados a tours.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                <Grid size={{ xs: 12, lg: 6 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                        Operatividad de Guías Turísticos (Salidas Asignadas)
                    </Typography>
                    <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', borderColor: 'divider' }}>
                        <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                            <Table sx={{ minWidth: 450 }}>
                                <TableHead sx={{ bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC') }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Guía</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Tours Guiados</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Pasajeros Atendidos</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {guidersRanking && guidersRanking.length > 0 ? (
                                        guidersRanking.map((guider) => (
                                            <TableRow key={guider.id} hover>
                                                <TableCell sx={{ fontWeight: 600 }}>{guider.name}</TableCell>
                                                <TableCell align="center">{guider.toursCount} viajes</TableCell>
                                                <TableCell align="center">
                                                    <Chip label={`${guider.passengersCount} personas`} size="small" color="secondary" variant="outlined" sx={{ fontWeight: 600 }} />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                                No hay guías asignados a tours.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}

/* Componente 4: Clientes Frecuentes */
function CustomersSection({ topCustomers }: { topCustomers: TopCustomer[] }) {
    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary', mb: 2, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                Top 10 Clientes Frecuentes por Consumo (Acumulado Histórico)
            </Typography>

            <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', borderColor: 'divider' }}>
                <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC') }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>N°</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Cliente</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>DNI / RUC</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Teléfono</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>N° Reservas</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>Monto Acumulado (S/)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {topCustomers && topCustomers.length > 0 ? (
                                topCustomers.map((cust, idx) => (
                                    <TableRow key={idx} hover sx={{ '&:hover': { bgcolor: 'rgba(0, 151, 167, 0.02)' } }}>
                                        <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>#{idx + 1}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{cust.name}</TableCell>
                                        <TableCell sx={{ color: 'text.secondary' }}>{cust.dni || '-'}</TableCell>
                                        <TableCell sx={{ color: 'text.secondary' }}>{cust.phone || '-'}</TableCell>
                                        <TableCell align="center">
                                            <Chip label={`${cust.reservationsCount} compras`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 800, color: 'primary.dark' }}>
                                            S/ {cust.totalSpent.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                        No hay registro de clientes registrado aún.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
}

export default function ReportsPage({
    periodLabel,
    kpis,
    monthlyRevenue,
    sellersRanking,
    driversRanking,
    guidersRanking,
    topCustomers,
}: ReportsPageProps) {
    const [currentTab, setCurrentTab] = useState(0);
    const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'allTime' | 'today'>('month');

    const handlePrintReport = () => {
        window.print();
    };

    const currentMonthMetrics = kpis?.currentMonth || {
        revenue: (kpis as any)?.totalRevenue || 0,
        reservations: (kpis as any)?.totalReservations || 0,
        seatsSold: (kpis as any)?.totalSeatsSold || 0,
        tours: (kpis as any)?.totalTours || 0,
        tickets: (kpis as any)?.totalTickets || 0,
        avgPrice: (kpis as any)?.averageTicketPrice || 0,
        occupancy: (kpis as any)?.averageOccupancyPercent || 0,
    };

    const allTimeMetrics = kpis?.allTime || currentMonthMetrics;
    const todayMetrics = kpis?.today || currentMonthMetrics;

    const activeMetrics: MetricPeriod =
        selectedPeriod === 'month'
            ? currentMonthMetrics
            : selectedPeriod === 'today'
                ? todayMetrics
                : allTimeMetrics;

    const revenueVal = Number(activeMetrics?.revenue || 0);
    const reservationsVal = Number(activeMetrics?.reservations || 0);
    const seatsSoldVal = Number(activeMetrics?.seatsSold || 0);
    const toursVal = Number(activeMetrics?.tours || 0);
    const ticketsVal = Number(activeMetrics?.tickets ?? reservationsVal ?? 0);
    const avgPriceVal = Number(activeMetrics?.avgPrice ?? (reservationsVal > 0 ? revenueVal / reservationsVal : 0));

    const periodTag =
        selectedPeriod === 'month'
            ? `Mes Actual · ${periodLabel || 'Actual'}`
            : selectedPeriod === 'today'
                ? 'Día Actual'
                : 'Histórico Total';

    const periodSubtitle =
        selectedPeriod === 'month'
            ? `Consolidado de ${periodLabel || 'este mes'}`
            : selectedPeriod === 'today'
                ? 'Métricas del día'
                : 'Acumulado desde la apertura';

    const maxMonthlyRevenue = Math.max(...(monthlyRevenue || []).map((m) => Number(m?.revenue || 0)), 1);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reportes Gerenciales y Estadísticas" />

            {/* Estilos CSS para Impresión A4 */}
            <style>{`
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 8mm 10mm;
                    }
                    html, body, #app, main, [role="main"], .sidebar-inset {
                        background: #ffffff !important;
                        background-color: #ffffff !important;
                        color: #0f172a !important;
                        width: 100% !important;
                        height: auto !important;
                        min-height: auto !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                    }
                    header, nav, aside, [role="navigation"], .no-print, [data-sidebar], .sidebar-inset > header {
                        display: none !important;
                    }
                    *, *::before, *::after {
                        box-shadow: none !important;
                        text-shadow: none !important;
                    }
                    .print-header {
                        display: block !important;
                        width: 100% !important;
                        margin-bottom: 12px !important;
                        padding-bottom: 6px !important;
                        border-bottom: 2px solid #0284c7 !important;
                    }
                    .print-header-title {
                        color: #0f172a !important;
                        font-size: 18px !important;
                        font-weight: 900 !important;
                    }
                    .print-header-subtitle {
                        color: #0284c7 !important;
                        font-weight: 700 !important;
                    }
                    .print-header-meta, .print-header-meta p, .print-header-meta strong {
                        color: #334155 !important;
                    }
                    .print-kpi-grid {
                        display: flex !important;
                        flex-direction: row !important;
                        flex-wrap: nowrap !important;
                        gap: 10px !important;
                        width: 100% !important;
                        margin: 0 0 12px 0 !important;
                    }
                    .print-kpi-grid > div {
                        flex: 1 1 0% !important;
                        width: 25% !important;
                        max-width: 25% !important;
                        margin: 0 !important;
                    }
                    .MuiCard-root, .MuiPaper-root, div.rounded-xl, div.rounded-lg {
                        background-color: #ffffff !important;
                        color: #0f172a !important;
                        border: 1px solid #cbd5e1 !important;
                        border-radius: 6px !important;
                        box-shadow: none !important;
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    .MuiTypography-root, p, span, h1, h2, h3, h4, h5, h6, td, th {
                        color: #0f172a !important;
                    }
                    .text-slate-500, .text-slate-400, .text-slate-600, .text-muted-foreground {
                        color: #475569 !important;
                    }
                    .MuiChip-root {
                        border: 1px solid #0284c7 !important;
                        background-color: #f0f9ff !important;
                        color: #0369a1 !important;
                    }
                    .MuiTableContainer-root {
                        overflow: visible !important;
                        overflow-x: visible !important;
                        overflow-y: visible !important;
                        width: 100% !important;
                        max-width: 100% !important;
                    }
                    .MuiTable-root {
                        width: 100% !important;
                        min-width: 100% !important;
                        max-width: 100% !important;
                        table-layout: auto !important;
                    }
                    .MuiTableCell-root {
                        color: #0f172a !important;
                        border-bottom: 1px solid #cbd5e1 !important;
                        padding: 4px 6px !important;
                        font-size: 10px !important;
                        white-space: normal !important;
                    }
                    .MuiTableHead-root .MuiTableCell-root {
                        background-color: #f1f5f9 !important;
                        font-weight: bold !important;
                        color: #0f172a !important;
                        font-size: 9.5px !important;
                    }
                    .print-section {
                        margin-bottom: 14px !important;
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    .print-section .MuiBox-root {
                        padding: 12px 14px !important;
                    }
                    ::-webkit-scrollbar {
                        display: none !important;
                        width: 0 !important;
                        height: 0 !important;
                    }
                }
            `}</style>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: { xs: 2, md: 3 }, width: '100%' }} className="print:p-0 print:gap-3">
                {/* Cabecera Corporativa Formal (Visible únicamente al imprimir) */}
                <div className="hidden print:block print-header mb-3 border-b-2 border-cyan-700 pb-2">
                    <div className="flex justify-between items-end">
                        <div>
                            <h1 className="text-xl font-black text-slate-900 print-header-title tracking-wider uppercase">
                                RIVIERA ESMERALDA TOUR
                            </h1>
                            <p className="text-xs font-bold text-cyan-700 print-header-subtitle uppercase tracking-wide">
                                INFORME CONSOLIDADO GERENCIAL Y OPERATIVO
                            </p>
                        </div>
                        <div className="text-right text-[10px] text-slate-700 print-header-meta space-y-0.5">
                            <p><strong className="text-slate-900 print-header-meta">Período de Análisis:</strong> {periodTag}</p>
                            <p><strong className="text-slate-900 print-header-meta">Fecha de Emisión:</strong> {new Date().toLocaleDateString('es-PE')}</p>
                        </div>
                    </div>
                </div>

                {/* Header Principal de Pantalla */}
                <Paper
                    variant="outlined"
                    sx={{
                        p: { xs: 2.5, sm: 3 },
                        borderRadius: 1.5,
                        bgcolor: 'background.paper',
                        borderColor: 'divider',
                        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
                        display: 'flex',
                        flexDirection: { xs: 'column', xl: 'row' },
                        alignItems: { xs: 'flex-start', md: 'center' },
                        justifyContent: 'space-between',
                        gap: 2.5,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: 1.5,
                                bgcolor: 'rgba(0, 151, 167, 0.08)',
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                border: '1px solid rgba(0, 151, 167, 0.2)',
                            }}
                        >
                            <Building2 size={24} />
                        </Box>

                        <Box>
                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5 }}>
                                <Typography
                                    variant="h5"    
                                    component="h1"
                                    sx={{
                                        fontWeight: 800,
                                        color: 'text.primary',
                                        fontSize: { xs: '1.35rem', sm: '1.6rem' },
                                        letterSpacing: '-0.3px',
                                    }}
                                >
                                    Reportes Gerenciales
                                </Typography>
                                <Chip
                                    label={periodTag}
                                    size="small"
                                    color="primary"
                                    sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                                />
                            </Stack>

                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                Consolidado operativo y financiero de Riviera Esmeralda Tour.
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: {xs: 'column', xl: 'row'}, width: { xs: '100%', md: 'auto' } }} className="no-print">
                        {/* Selector de Período */}
                        <ToggleButtonGroup
                            value={selectedPeriod}
                            exclusive
                            onChange={(_, newPeriod) => {
                                if (newPeriod) setSelectedPeriod(newPeriod);
                            }}
                            size="small"
                            color="primary"
                            sx={{
                                bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC'),
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'divider',
                                '& .MuiToggleButton-root': {
                                    px: 2,
                                    py: 0.75,
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    fontSize: '0.825rem',
                                    borderRadius: 1.5,
                                },
                            }}
                        >
                            <ToggleButton value="month">
                                <Calendar className="size-3.5 mr-1.5" />
                                Este Mes ({periodLabel || 'Actual'})
                            </ToggleButton>
                            <ToggleButton value="today">
                                <Clock className="size-3.5 mr-1.5" />
                                Hoy
                            </ToggleButton>
                            <ToggleButton value="allTime">
                                <History className="size-3.5 mr-1.5" />
                                Histórico Total
                            </ToggleButton>
                        </ToggleButtonGroup>

                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Printer className="size-4" />}
                            onClick={handlePrintReport}
                            disableElevation
                            sx={{
                                borderRadius: 2,
                                px: 2.5,
                                py: 1,
                                fontWeight: 700,
                                fontSize: '0.875rem',
                                textTransform: 'none',
                            }}
                            fullWidth
                        >
                            Imprimir Reporte
                        </Button>
                    </Box>
                </Paper>

                {/* Strip de Filtro y Moneda */}
                <Paper
                    variant="outlined"
                    sx={{
                        px: 2.5,
                        py: 1.25,
                        borderRadius: 2,
                        bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 151, 167, 0.03)'),
                        borderColor: 'rgba(0, 151, 167, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 1,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary', fontSize: '0.825rem' }}>
                        <Filter className="size-4 text-cyan-600" />
                        <Typography variant="body2" sx={{ fontSize: '0.825rem', color: 'text.secondary' }}>
                            Métricas correspondientes a: <Box component="strong" sx={{ color: 'text.primary', fontWeight: 700 }}>{periodTag}</Box> ({periodSubtitle})
                        </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                        Moneda: PEN (S/)
                    </Typography>
                </Paper>

                {/* 4 KPI Cards Rectangulares Horizontales */}
                <Grid container spacing={2.5} sx={{ width: '100%', margin: 0 }} className="print-kpi-grid">
                    {/* KPI 1: Ingresos */}
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                bgcolor: 'background.paper',
                                borderColor: 'divider',
                                transition: 'all 0.2s ease',
                                '&:hover': { boxShadow: '0 4px 14px 0 rgba(0, 151, 167, 0.1)', transform: 'translateY(-1px)' },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', fontSize: '0.68rem' }}>
                                    Ingresos Recaudados
                                </Typography>
                                <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: 'rgba(0, 169, 157, 0.1)', color: '#00A99D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <TrendingUp className="size-4" />
                                </Box>
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                                S/ {revenueVal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontSize: '0.72rem' }}>
                                Promedio por reserva: <Box component="strong" sx={{ color: 'text.primary' }}>S/ {avgPriceVal.toFixed(2)}</Box>
                            </Typography>
                        </Paper>
                    </Grid>

                    {/* KPI 2: Pasajes Vendidos */}
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                bgcolor: 'background.paper',
                                borderColor: 'divider',
                                transition: 'all 0.2s ease',
                                '&:hover': { boxShadow: '0 4px 14px 0 rgba(0, 151, 167, 0.1)', transform: 'translateY(-1px)' },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', fontSize: '0.68rem' }}>
                                    Pasajes Vendidos
                                </Typography>
                                <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#2E7D32', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Users className="size-4" />
                                </Box>
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                                {seatsSoldVal} <Box component="span" sx={{ fontSize: '0.8rem', fontWeight: 500, color: 'text.secondary' }}>asientos ocupados</Box>
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontSize: '0.72rem' }}>
                                Promedio: <Box component="strong" sx={{ color: 'text.primary' }}>{(reservationsVal > 0 ? (seatsSoldVal / reservationsVal).toFixed(1) : '0')} pasajes</Box> por reserva
                            </Typography>
                        </Paper>
                    </Grid>

                    {/* KPI 3: Tours Programados */}
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                bgcolor: 'background.paper',
                                borderColor: 'divider',
                                transition: 'all 0.2s ease',
                                '&:hover': { boxShadow: '0 4px 14px 0 rgba(0, 151, 167, 0.1)', transform: 'translateY(-1px)' },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', fontSize: '0.68rem' }}>
                                    Tours Programados
                                </Typography>
                                <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: 'rgba(2, 132, 199, 0.1)', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Bus className="size-4" />
                                </Box>
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                                {toursVal} <Box component="span" sx={{ fontSize: '0.8rem', fontWeight: 500, color: 'text.secondary' }}>salidas</Box>
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontSize: '0.72rem' }}>
                                Viajes agendados en itinerario
                            </Typography>
                        </Paper>
                    </Grid>

                    {/* KPI 4: Boletas Emitidas */}
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                bgcolor: 'background.paper',
                                borderColor: 'divider',
                                transition: 'all 0.2s ease',
                                '&:hover': { boxShadow: '0 4px 14px 0 rgba(0, 151, 167, 0.1)', transform: 'translateY(-1px)' },
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary', fontSize: '0.68rem' }}>
                                    Boletas Emitidas
                                </Typography>
                                <Box sx={{ width: 36, height: 36, borderRadius: 1.5, bgcolor: 'rgba(124, 58, 237, 0.1)', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <ReceiptText className="size-4" />
                                </Box>
                            </Box>
                            <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                                {ticketsVal} <Box component="span" sx={{ fontSize: '0.8rem', fontWeight: 500, color: 'text.secondary' }}>comprobantes</Box>
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontSize: '0.72rem' }}>
                                Comprobantes de venta válidos
                            </Typography>
                        </Paper>
                    </Grid>
                </Grid>

                {/* PESTAÑAS NAVEGABLES PANTALLA */}
                <Paper variant="outlined" sx={{ borderRadius: 1.5, overflow: 'hidden', borderColor: 'divider' }} className="no-print">
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC') }}>
                        <Tabs
                            value={currentTab}
                            onChange={(_, newValue) => setCurrentTab(newValue)}
                            variant="scrollable"
                            scrollButtons="auto"
                            allowScrollButtonsMobile
                            textColor="primary"
                            indicatorColor="primary"
                            sx={{
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    fontSize: '0.875rem',
                                    minHeight: 48,
                                    px: { xs: 2, sm: 3 },
                                    whiteSpace: 'nowrap',
                                },
                            }}
                        >
                            <Tab icon={<BarChart3 className="size-4 mr-1" />} iconPosition="start" label="Evolución Mensual" />
                            <Tab icon={<Award className="size-4 mr-1" />} iconPosition="start" label="Rendimiento Vendedores" />
                            <Tab icon={<Compass className="size-4 mr-1" />} iconPosition="start" label="Choferes y Guías" />
                            <Tab icon={<UserCheck className="size-4 mr-1" />} iconPosition="start" label="Clientes Frecuentes" />
                        </Tabs>
                    </Box>

                    {currentTab === 0 && <MonthlySection monthlyRevenue={monthlyRevenue} maxMonthlyRevenue={maxMonthlyRevenue} />}
                    {currentTab === 1 && <SellersSection sellersRanking={sellersRanking} />}
                    {currentTab === 2 && <StaffSection driversRanking={driversRanking} guidersRanking={guidersRanking} />}
                    {currentTab === 3 && <CustomersSection topCustomers={topCustomers} />}
                </Paper>

                {/* MODO IMPRESIÓN (A4) */}
                <div className="hidden print:block space-y-4">
                    <Paper elevation={0} className="print-section">
                        <MonthlySection monthlyRevenue={monthlyRevenue} maxMonthlyRevenue={maxMonthlyRevenue} />
                    </Paper>

                    <Paper elevation={0} className="print-section">
                        <SellersSection sellersRanking={sellersRanking} />
                    </Paper>

                    <Paper elevation={0} className="print-section">
                        <StaffSection driversRanking={driversRanking} guidersRanking={guidersRanking} />
                    </Paper>

                    <Paper elevation={0} className="print-section">
                        <CustomersSection topCustomers={topCustomers} />
                    </Paper>
                </div>
            </Box>
        </AppLayout>
    );
}

