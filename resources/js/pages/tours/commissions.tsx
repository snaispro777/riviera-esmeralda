import React, { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import type { BreadcrumbItem, ElectronicTicket, Tour } from '@/types';
import ETicket from '@/components/e-ticket';
import CustomModal from '@/components/ui/custom-modal';
import { tours } from '@/routes';
import { formatearFechaAEspaniol, formatearHoraA12 } from '@/lib/utils';
import {
    ArrowLeft,
    DollarSign,
    Building2,
    Users,
    Bus,
    Ticket,
    Receipt,
    Wallet,
    TrendingUp,
    Eye,
    X,
    User,
    FileText,
} from 'lucide-react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    IconButton,
    Modal,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';

type ReservationItem = {
    id: number;
    customerName: string;
    customerDni: string;
    seatsCount: number;
    totalSellingPrice: number;
    unitPrice?: number;
    effectiveRetentionPerSeat?: number;
    companyRetention: number;
    sellerEarnings: number;
    ticketNumber: string;
    electronicTicket?: ElectronicTicket | null;
};

type SellerBreakdown = {
    sellerId: number;
    sellerName: string;
    retentionPerSeat: number;
    totalSeatsSold: number;
    totalRevenue: number;
    totalCompanyRetention: number;
    totalSellerEarnings: number;
    reservations: ReservationItem[];
};

type Summary = {
    totalReservations: number;
    totalSeatsSold: number;
    totalRevenue: number;
    totalCompanyRetention: number;
    totalSellersNetEarnings: number;
};

type Props = {
    tour: Tour & {
        driver?: { firstName: string; lastName: string };
        guider?: { firstName: string; lastName: string };
    };
    summary: Summary;
    sellerBreakdown: SellerBreakdown[];
};

const modalStyle = {
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '95%',
    maxWidth: 1100,
    maxHeight: '90vh',
    bgcolor: 'background.paper',
    borderRadius: '20px',
    boxShadow: 24,
    p: 0,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column' as const,
};

export default function TourCommissions({ tour, summary, sellerBreakdown }: Props) {
    const [selectedSeller, setSelectedSeller] = useState<SellerBreakdown | null>(null);
    const [viewingTicket, setViewingTicket] = useState<ElectronicTicket | null>(null);
    const [ticketModalOpen, setTicketModalOpen] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Tours',
            href: tours(),
        },
        {
            title: `Tour #${tour.id}`,
            href: `/tours/${tour.id}/edit`,
        },
        {
            title: 'Comisiones',
            href: `/tours/${tour.id}/commissions`,
        },
    ];

    const driverName = tour.driver ? `${tour.driver.firstName} ${tour.driver.lastName}` : 'No asignado';
    const guiderName = tour.guider ? `${tour.guider.firstName} ${tour.guider.lastName}` : 'No asignado';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Comisiones Tour #${tour.id}`} />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Header Action Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outlined"
                            startIcon={<ArrowLeft className="size-4" />}
                            onClick={() => router.get('/tours')}
                            sx={{ borderRadius: '12px', textTransform: 'none' }}
                        >
                            Volver a Tours
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Receipt className="size-6 text-emerald-600 dark:text-emerald-400" />
                                Comisiones y Retenciones – Tour #{tour.id}
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-gray-400">
                                Salida del {formatearFechaAEspaniol(tour.date)} a las {formatearHoraA12(tour.departureTime)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tour Info Banner */}
                <Paper
                    elevation={0}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-emerald-50/50 via-white to-sky-50/50 dark:border-gray-800 dark:from-gray-900 dark:to-gray-900 shadow-sm"
                >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div className="flex items-center gap-2">
                            <Bus className="size-4 text-sky-600" />
                            <div>
                                <span className="text-slate-400 block">Chofer</span>
                                <span className="font-semibold text-slate-700 dark:text-gray-200">{driverName}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Users className="size-4 text-emerald-600" />
                            <div>
                                <span className="text-slate-400 block">Guía</span>
                                <span className="font-semibold text-slate-700 dark:text-gray-200">{guiderName}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Ticket className="size-4 text-purple-600" />
                            <div>
                                <span className="text-slate-400 block">Total Reservaciones</span>
                                <span className="font-semibold text-slate-700 dark:text-gray-200">{summary.totalReservations} reservas</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <TrendingUp className="size-4 text-amber-600" />
                            <div>
                                <span className="text-slate-400 block">Asientos Vendidos</span>
                                <span className="font-semibold text-slate-700 dark:text-gray-200">{summary.totalSeatsSold} asientos</span>
                            </div>
                        </div>
                    </div>
                </Paper>

                {/* Top Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Total Recaudado */}
                    <Card className="rounded-2xl border border-slate-200/80 shadow-sm dark:border-gray-800">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-medium text-slate-500 dark:text-gray-400">Total Recaudado</span>
                                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                                    S/ {summary.totalRevenue.toFixed(2)}
                                </p>
                                <span className="text-[10px] text-slate-400">Ventas brutas del tour</span>
                            </div>
                            <div className="size-11 rounded-2xl bg-sky-100 dark:bg-sky-950 flex items-center justify-center text-sky-600 dark:text-sky-400">
                                <DollarSign className="size-6" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Retención Empresa */}
                    <Card className="rounded-2xl border border-slate-200/80 shadow-sm dark:border-gray-800">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Retención Empresa</span>
                                <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                                    S/ {summary.totalCompanyRetention.toFixed(2)}
                                </p>
                                <span className="text-[10px] text-slate-400">Ingreso neto para la empresa</span>
                            </div>
                            <div className="size-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                <Building2 className="size-6" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Ganancia Vendedores */}
                    <Card className="rounded-2xl border border-slate-200/80 shadow-sm dark:border-gray-800">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Ganancia Vendedores</span>
                                <p className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1">
                                    S/ {summary.totalSellersNetEarnings.toFixed(2)}
                                </p>
                                <span className="text-[10px] text-slate-400">Comisión total pagada</span>
                            </div>
                            <div className="size-11 rounded-2xl bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400">
                                <Wallet className="size-6" />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Asientos Vendidos */}
                    <Card className="rounded-2xl border border-slate-200/80 shadow-sm dark:border-gray-800">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-medium text-purple-600 dark:text-purple-400">Asientos Ocupados</span>
                                <p className="text-2xl font-black text-purple-700 dark:text-purple-400 mt-1">
                                    {summary.totalSeatsSold}
                                </p>
                                <span className="text-[10px] text-slate-400">Pasajeros confirmados</span>
                            </div>
                            <div className="size-11 rounded-2xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-600 dark:text-purple-400">
                                <Users className="size-6" />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Section: Sellers Summary Table */}
                <Paper
                    elevation={0}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 overflow-hidden"
                >
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-gray-800">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                Resumen de Comisiones por Vendedor
                            </h2>
                            <p className="text-xs text-slate-400">
                                Lista de vendedores con participación en este tour y sus comisiones acumuladas.
                            </p>
                        </div>
                    </div>

                    <TableContainer className="mt-4">
                        <Table>
                            <TableHead>
                                <TableRow className="bg-slate-50 dark:bg-gray-800/80">
                                    <TableCell sx={{ fontWeight: 'bold', fontSize: '12px' }}>Vendedor</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Retención / Asiento</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Reservaciones</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Asientos Vendidos</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Venta Bruta</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Retenido Empresa</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Ganancia Vendedor</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '12px' }}>Acciones</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {sellerBreakdown && sellerBreakdown.length > 0 ? (
                                    sellerBreakdown.map((sb) => (
                                        <TableRow
                                            key={sb.sellerId}
                                            className="hover:bg-slate-50/60 dark:hover:bg-gray-800/40 transition-colors"
                                        >
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs">
                                                        {sb.sellerName.charAt(0)}
                                                    </div>
                                                    <span className="font-semibold text-slate-800 dark:text-gray-200 text-xs">
                                                        {sb.sellerName}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={`S/ ${sb.retentionPerSeat.toFixed(2)}`}
                                                    size="small"
                                                    color="primary"
                                                    variant="outlined"
                                                    sx={{ borderRadius: '8px', fontSize: '11px', fontWeight: 'bold' }}
                                                />
                                            </TableCell>
                                            <TableCell align="center" className="text-xs">
                                                {sb.reservations.length}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={`${sb.totalSeatsSold} asientos`}
                                                    size="small"
                                                    sx={{ borderRadius: '8px', fontSize: '11px', bgcolor: 'slate.100' }}
                                                />
                                            </TableCell>
                                            <TableCell align="right" className="text-xs font-medium">
                                                S/ {sb.totalRevenue.toFixed(2)}
                                            </TableCell>
                                            <TableCell align="right" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                S/ {sb.totalCompanyRetention.toFixed(2)}
                                            </TableCell>
                                            <TableCell align="right" className="text-xs font-bold text-amber-600 dark:text-amber-400">
                                                S/ {sb.totalSellerEarnings.toFixed(2)}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    size="small"
                                                    startIcon={<Eye className="size-3.5" />}
                                                    onClick={() => setSelectedSeller(sb)}
                                                    sx={{
                                                        borderRadius: '10px',
                                                        textTransform: 'none',
                                                        fontSize: '11px',
                                                        py: 0.5,
                                                        px: 1.5,
                                                    }}
                                                >
                                                    Ver Detalle
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center" className="py-8 text-slate-400">
                                            No hay reservaciones registradas en este tour.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </div>

            {/* Detailed Reservations Modal */}
            <Modal
                open={Boolean(selectedSeller)}
                onClose={() => setSelectedSeller(null)}
                aria-labelledby="modal-seller-detail-title"
            >
                <Box sx={modalStyle}>
                    {selectedSeller && (
                        <>
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-gray-800 bg-slate-50/80 dark:bg-gray-800/80">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                                        <User className="size-5" />
                                    </div>
                                    <div>
                                        <h3 id="modal-seller-detail-title" className="text-base font-bold text-slate-900 dark:text-white">
                                            Detalle de Ventas – {selectedSeller.sellerName}
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-gray-400">
                                            Retención configurada: <span className="font-semibold text-emerald-600">S/ {selectedSeller.retentionPerSeat.toFixed(2)} por asiento</span>
                                        </p>
                                    </div>
                                </div>
                                <IconButton onClick={() => setSelectedSeller(null)} size="small">
                                    <X className="size-5" />
                                </IconButton>
                            </div>

                            {/* Modal Content */}
                            <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
                                {/* Mini Stats Summary Inside Modal */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                    <div className="bg-slate-50 dark:bg-gray-800 p-3 rounded-xl border border-slate-200/70 dark:border-gray-700">
                                        <span className="text-slate-400 block text-[10px]">Total Reservaciones</span>
                                        <span className="font-bold text-slate-800 dark:text-gray-200 text-sm">
                                            {selectedSeller.reservations.length} ({selectedSeller.totalSeatsSold} asientos)
                                        </span>
                                    </div>
                                    <div className="bg-sky-50 dark:bg-sky-950/40 p-3 rounded-xl border border-sky-200/70 dark:border-sky-800">
                                        <span className="text-sky-600 block text-[10px]">Venta Bruta Total</span>
                                        <span className="font-bold text-sky-700 dark:text-sky-300 text-sm">
                                            S/ {selectedSeller.totalRevenue.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-200/70 dark:border-emerald-800">
                                        <span className="text-emerald-600 block text-[10px]">Retención Empresa</span>
                                        <span className="font-bold text-emerald-700 dark:text-emerald-300 text-sm">
                                            S/ {selectedSeller.totalCompanyRetention.toFixed(2)}
                                        </span>
                                    </div>
                                    <div className="bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl border border-amber-200/70 dark:border-amber-800">
                                        <span className="text-amber-600 block text-[10px]">Ganancia Vendedor</span>
                                        <span className="font-bold text-amber-700 dark:text-amber-300 text-sm">
                                            S/ {selectedSeller.totalSellerEarnings.toFixed(2)}
                                        </span>
                                    </div>
                                </div>

                                {/* Reservations Table */}
                                <TableContainer component={Paper} elevation={0} className="border border-slate-200/80 dark:border-gray-800 rounded-xl overflow-hidden">
                                    <Table size="small" sx={{ minWidth: 800 }}>
                                        <TableHead>
                                            <TableRow className="bg-slate-100/90 dark:bg-gray-800 border-b border-slate-200 dark:border-gray-700">
                                                <TableCell sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Cliente Principal</TableCell>
                                                <TableCell sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>DNI</TableCell>
                                                <TableCell sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Boleta</TableCell>
                                                <TableCell align="center" sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Asientos</TableCell>
                                                <TableCell align="right" sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Total Venta</TableCell>
                                                <TableCell align="right" sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Retención Empresa</TableCell>
                                                <TableCell align="right" sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Ganancia Vendedor</TableCell>
                                                <TableCell align="center" sx={{ fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', py: 1.5 }}>Acciones</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {selectedSeller.reservations.map((res) => (
                                                <TableRow key={res.id} hover className="transition-colors hover:bg-slate-50/70 dark:hover:bg-gray-800/50">
                                                    <TableCell sx={{ fontSize: '12px', fontWeight: 'medium', whiteSpace: 'nowrap' }}>{res.customerName}</TableCell>
                                                    <TableCell sx={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{res.customerDni}</TableCell>
                                                    <TableCell sx={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                                                        <span className="font-mono text-[11px] bg-slate-100 dark:bg-gray-800 px-2 py-1 rounded border border-slate-200/60 dark:border-gray-700 whitespace-nowrap">
                                                            {res.ticketNumber}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ fontSize: '12px', whiteSpace: 'nowrap' }}>
                                                        <Chip label={res.seatsCount} size="small" sx={{ height: 22, fontSize: 11, fontWeight: 'bold' }} />
                                                    </TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '12px', fontWeight: 'medium', whiteSpace: 'nowrap' }}>
                                                        S/ {res.totalSellingPrice.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '12px', color: 'emerald.main', fontWeight: 'semibold', whiteSpace: 'nowrap' }}>
                                                        S/ {res.companyRetention.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '12px', color: 'amber.main', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                                        S/ {res.sellerEarnings.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                                                        {res.electronicTicket ? (
                                                            <Tooltip title="Ver Boleta Electrónica (Solo Lectura)">
                                                                <Button
                                                                    size="small"
                                                                    variant="outlined"
                                                                    color="info"
                                                                    startIcon={<Eye className="size-3.5" />}
                                                                    onClick={() => {
                                                                        setViewingTicket(res.electronicTicket as ElectronicTicket);
                                                                        setTicketModalOpen(true);
                                                                    }}
                                                                    sx={{
                                                                        borderRadius: '8px',
                                                                        fontSize: '11px',
                                                                        textTransform: 'none',
                                                                        whiteSpace: 'nowrap',
                                                                        py: 0.25,
                                                                        px: 1.25,
                                                                    }}
                                                                >
                                                                    Ver Boleta
                                                                </Button>
                                                            </Tooltip>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">Sin Boleta</span>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </div>

                            {/* Modal Footer */}
                            <div className="p-4 border-t border-slate-200 dark:border-gray-800 bg-slate-50/50 dark:bg-gray-800/50 flex justify-end">
                                <Button
                                    variant="outlined"
                                    color="inherit"
                                    onClick={() => setSelectedSeller(null)}
                                    sx={{ borderRadius: '10px', textTransform: 'none' }}
                                >
                                    Cerrar
                                </Button>
                            </div>
                        </>
                    )}
                </Box>
            </Modal>

            {/* Electronic Ticket Detail View Modal */}
            <CustomModal open={ticketModalOpen} handleClose={() => setTicketModalOpen(false)}>
                <ETicket ticket={viewingTicket} onClose={() => setTicketModalOpen(false)} />
            </CustomModal>
        </AppLayout>
    );
}
