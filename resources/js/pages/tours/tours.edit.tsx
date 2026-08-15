import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { tours } from '@/routes';
import type {
    BreadcrumbItem,
    ElectronicTicket,
    Employee,
    Reservation,
    Seat,
    Tour,
} from '@/types';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import {
    Button,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Popover,
    Select,
    Tooltip,
    useTheme,
    Zoom,
} from '@mui/material';
import { DepartureBoard, EventSeat } from '@mui/icons-material';
import Form, { useForm } from 'react-form-ease';
import { DatePicker, TimePicker } from '@mui/x-date-pickers';
import CustomModal from '@/components/ui/custom-modal';
import exportAsImage from '@/lib/utils';
import { getLogoSrc } from '@/lib/logo';
import ReservationForm from '@/components/reservation-form';
import SeatIcon from '@/components/seat-icon';
import SeatLegend from '@/components/seat-legend';
import DownloadIcon from '@mui/icons-material/Download';
import PrintIcon from '@mui/icons-material/Print';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import SaveIcon from '@mui/icons-material/Save';
import Swal from 'sweetalert2';
import { useNotification } from '@/components/ui/notification';
import { EyeIcon } from 'lucide-react';
import SeatHoverCardContent from '@/components/seat-hover-card-content';
import Box from '@mui/material/Box';
import AppLogoIcon from '@/components/app-logo-icon';
import ETicket from '@/components/e-ticket';
import { log } from 'console';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'City Tour',
        href: tours(),
    },
    {
        title: 'Creando nuevo Tour',
        href: tours(),
    },
];

type TourEditProps = {
    tour: Tour;
    drivers: Employee[];
    guiders: Employee[];
    sellers: Array<Employee>;
};

dayjs.locale('es');

export default function ToursEdit({
    tour,
    drivers,
    guiders,
    sellers,
}: TourEditProps) {
    const [openReservationModal, setOpenReservationModal] = useState(false);
    const [openETicketModal, setOpenETicketModal] = useState(false);
    const [openSpreadsheetModal, setOpenSpreadsheetModal] = useState(false);
    const [openTicketModal, setOpenTicketModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<ElectronicTicket | null>(null);
    const theme = useTheme();
    const isDarkMode = theme.palette.mode === 'dark';
    const [selectedReservation, setselectedReservation] = useState<
        Reservation | undefined
    >(undefined);

    const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);

    const [hoverPopoverAnchorEl, setHoverPopoverAnchorEl] =
        useState<HTMLElement | null>(null);

    const [hoverPopoverSeat, setHoverPopoverSeat] = useState<Seat | null>(null);

    const closeHoverPopoverTimerRef = useRef<ReturnType<
        typeof setTimeout
    > | null>(null);

    const { notify, notifyCrud, notifyError } = useNotification();
    const pageProps = usePage().props as any;
    const { logoFile, logoVersion, seatingHeaderFile, seatingHeaderVersion } = pageProps;

    const [seatingChartTitle, setSeatingChartTitle] = useState<string>('');

    useEffect(() => {
        const updateTitle = () => {
            setSeatingChartTitle(localStorage.getItem('seating_chart_title') || 'PLANILLA DE CONTROL DE ASIENTOS');
        };
        updateTitle();
        window.addEventListener('seating_chart_title_updated', updateTitle);
        return () => window.removeEventListener('seating_chart_title_updated', updateTitle);
    }, []);

    const { formData, updateForm, ...form } = useForm({
        data: {
            id: tour.id ?? -1,
            driver: tour.driver,
            guider: tour.guider,
            arrivalTime: tour.arrivalTime ?? '',
            departureTime: tour.departureTime ?? '',
            date: tour.date ?? '',
            duration: tour.duration ?? '',
            reservations: tour.reservations ?? [],
        } as Tour,
    });

    const MIN_SEAT_SIZE = 3;
    const [seatSize] = useState<number>(MIN_SEAT_SIZE);

    const spreadsheetRef = useRef<HTMLDivElement>(null);

    const [firstFloorSeats, setFirstFloorSeats] = useState<Seat[]>(
        Array.from({ length: 24 }, (_, index) => ({
            seatNumber: index + 1,
            status: 'AVAILABLE' as const,
            floorNumber: 1,
        })),
    );

    const [secondFloorSeats, setSecondFloorSeats] = useState<Seat[]>(
        Array.from({ length: 40 }, (_, index) => ({
            seatNumber: index + 1,
            status: 'AVAILABLE' as const,
            floorNumber: 2,
        })),
    );

    const hoverPopoverOpen =
        Boolean(hoverPopoverAnchorEl) && Boolean(hoverPopoverSeat);

    const soldSeatsNumber = useMemo(() => {
        return tour.reservations.reduce(
            (accumulator, reservation) =>
                accumulator + reservation.reservedSeats.length,
            0,
        );
    }, [tour.reservations]);

    const selectedSeatsNumber = useMemo(() => {
        return (
            firstFloorSeats.filter((seat) => seat.status === 'SELECTED')
                .length +
            secondFloorSeats.filter((seat) => seat.status === 'SELECTED').length
        );
    }, [firstFloorSeats, secondFloorSeats]);
    const hasSelectedSeats = selectedSeatsNumber > 0;
    const firstFloorSeatsWithReservations: Seat[] = useMemo(() => {
        return firstFloorSeats.map((seat: Seat) => {
            const reservation = tour.reservations.find((r) =>
                r.reservedSeats.some(
                    (rs) =>
                        rs.seatNumber === seat.seatNumber &&
                        rs.floorNumber === 1,
                ),
            );

            return {
                ...seat,
                status: reservation ? ('RESERVED' as const) : seat.status,
                color: reservation?.colorGroup,
                seller: reservation?.seller,
                reservation,
            } as Seat;
        });
    }, [firstFloorSeats, tour.reservations]);

    const secondFloorSeatsWithReservations: Seat[] = useMemo(() => {
        return secondFloorSeats.map((seat) => {
            const reservation = tour.reservations.find((r) =>
                r.reservedSeats.some(
                    (rs) =>
                        rs.seatNumber === seat.seatNumber &&
                        rs.floorNumber === 2,
                ),
            );

            return {
                ...seat,
                status: reservation ? ('RESERVED' as const) : seat.status,
                color: reservation?.colorGroup,
                seller: reservation?.seller,
                reservation,
            } as Seat;
        });
    }, [secondFloorSeats, tour.reservations]);

    const clearHoverPopoverCloseTimer = () => {
        if (closeHoverPopoverTimerRef.current) {
            clearTimeout(closeHoverPopoverTimerRef.current);
            closeHoverPopoverTimerRef.current = null;
        }
    };

    const handleHoverPopoverOpen = (
        event: React.MouseEvent<HTMLElement>,
        seat: Seat,
    ) => {
        if (seat.status !== 'RESERVED') {
            return;
        }

        clearHoverPopoverCloseTimer();
        setHoverPopoverSeat(seat);
        setHoverPopoverAnchorEl(event.currentTarget);
    };

    const handleHoverPopoverClose = () => {
        clearHoverPopoverCloseTimer();

        closeHoverPopoverTimerRef.current = setTimeout(() => {
            setHoverPopoverAnchorEl(null);
        }, 140);
    };

    const handleHoverPopoverForceClose = () => {
        clearHoverPopoverCloseTimer();
        setHoverPopoverAnchorEl(null);
    };

    const handleClickOnReservedSeat = (seat: Seat) => {
        setselectedReservation(
            tour.reservations.find((r) => r.id === seat.reservation?.id),
        );

        setOpenReservationModal(true);
    };

    const handleEditReservationFromHover = (seat: Seat) => {
        handleHoverPopoverForceClose();
        handleClickOnReservedSeat(seat);
    };

    const handleViewTicketFromHover = (seat: Seat) => {
        
        handleHoverPopoverForceClose();
        const ticket = seat.reservation?.electronicTicket;
        if (ticket) {
            const fullTicket = {
                ...ticket,
                reservation: ticket.reservation || seat.reservation,
                customerName: ticket.customerName || `${seat.reservation?.customerFirstName || seat.reservation?.customer_first_name || ''} ${seat.reservation?.customerLastName || seat.reservation?.customer_last_name || ''}`.trim(),
                customerDni: ticket.customerDni || seat.reservation?.customerDni || seat.reservation?.customer_dni,
                customerPhone: ticket.customerPhone || seat.reservation?.customerPhone || seat.reservation?.customer_phone,
                sellerName: ticket.sellerName || (seat.reservation?.seller ? `${seat.reservation.seller.firstName} ${seat.reservation.seller.lastName}` : undefined),
                tourDate: ticket.tourDate || formData.date,
            };
            setSelectedTicket(fullTicket);
            setOpenETicketModal(true);
        } else {
            notify({
                type: 'error',
                message: 'No se encontró la boleta electrónica para esta reservación',
            });
        }
    };

    const handleSelectSeat = (seatNumber: number, floorNumber: number) => {
        if (floorNumber === 1) {
            setFirstFloorSeats((prevSeats) =>
                prevSeats.map((seat) => {
                    if (
                        seat.seatNumber === seatNumber &&
                        seat.status !== 'RESERVED'
                    ) {
                        return {
                            ...seat,
                            status:
                                seat.status === 'SELECTED'
                                    ? 'AVAILABLE'
                                    : 'SELECTED',
                        };
                    }

                    return seat;
                }),
            );

            return;
        }

        setSecondFloorSeats((prevSeats) =>
            prevSeats.map((seat) => {
                if (
                    seat.seatNumber === seatNumber &&
                    seat.status !== 'RESERVED'
                ) {
                    return {
                        ...seat,
                        status:
                            seat.status === 'SELECTED'
                                ? 'AVAILABLE'
                                : 'SELECTED',
                    };
                }

                return seat;
            }),
        );
    };

    const handleDownloadSpreadsheet = async () => {
        if (spreadsheetRef.current === null) {
            notify({
                type: 'error',
                message: 'No se encontró la planilla para descargar',
            });

            return;
        }

        await exportAsImage(spreadsheetRef.current, 'Planilla.jpg');
    };

    const handleEditTour = async () => {
        router.put(
            `/tours/${tour.id}`,
            {
                date: formData.date,
                departureTime: formData.departureTime,
                arrivalTime: formData.arrivalTime,
                duration: formData.duration || null,
                driver: formData.driver,
                guider: formData.guider,
            },
            {
                onSuccess: () => {
                    notifyCrud('update', 'Tour');
                },
                onError: () => {
                    notifyError('Ocurrió un error al guardar los cambios del tour.');
                },
            },
        );
    };

    const handleCleanSelectedSeats = () => {
        setSecondFloorSeats((prevSeats) =>
            prevSeats.map((seat) =>
                seat.status === 'SELECTED'
                    ? {
                        ...seat,
                        status: 'AVAILABLE',
                    }
                    : seat,
            ),
        );

        setFirstFloorSeats((prevSeats) =>
            prevSeats.map((seat) =>
                seat.status === 'SELECTED'
                    ? {
                        ...seat,
                        status: 'AVAILABLE',
                    }
                    : seat,
            ),
        );
    };

    const handleMakeReservation = () => {
        if (selectedSeatsNumber === 0) {
            notify({
                type: 'error',
                message: 'No hay asientos seleccionados',
            });

            return;
        }

        setSelectedSeats(
            Array.from(
                firstFloorSeats.filter((seat) => seat.status === 'SELECTED'),
            ).concat(
                Array.from(
                    secondFloorSeats.filter(
                        (seat) => seat.status === 'SELECTED',
                    ),
                ),
            ),
        );

        setOpenReservationModal(true);
    };

    const handleCloseReservationModal = () => {
        setselectedReservation(undefined);
        setSelectedSeats([]);
        setOpenReservationModal(false);
    };

    const handleDeleteReservation = (reservationId: number | undefined) => {
        if (!reservationId) {
            notify({
                type: 'error',
                message: 'No se encontró la reservación',
            });

            return;
        }

        handleHoverPopoverForceClose();

        Swal.fire({
            title: '¿Estás seguro de eliminar esta reservación?',
            text: 'Esta acción no se puede deshacer',
            showCancelButton: true,
            icon: 'question',
            confirmButtonColor: '#0097a7',
            cancelButtonColor: '#f44336',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/reservations/${reservationId}`, {
                    onSuccess: () => {
                        notifyCrud('delete', 'Reservación');
                    },
                    onError: (errors) => {
                        Object.values(errors).forEach((error) => {
                            notifyError(error);
                        });
                    },
                });
            }
        });
    };

    const getSellerInitials = (seat: Seat): string => {
        if (!seat.seller) {
            return '';
        }

        const firstInitial = seat.seller.firstName?.charAt(0) ?? '';
        const lastInitial = seat.seller.lastName?.charAt(0) ?? '';

        return firstInitial.concat(lastInitial);
    };

    const renderSeat = (seat: Seat, floorNumber: number) => {
        return (
            <div className={'flex flex-col items-center'}>
                <Button
                    onClick={() => {
                        if (seat.status !== 'RESERVED') {
                            handleSelectSeat(seat.seatNumber, floorNumber);
                        }
                    }}
                    onMouseEnter={(event) =>
                        handleHoverPopoverOpen(event, seat)
                    }
                    onMouseLeave={handleHoverPopoverClose}
                    disableRipple
                    sx={{
                        p: 0,
                        minWidth: 'auto',
                        flexDirection: 'column',
                        backgroundColor: 'transparent',
                        '&:hover': {
                            backgroundColor: 'transparent',
                        },
                    }}
                >
                    <SeatIcon
                        size={seatSize}
                        label={getSellerInitials(seat)}
                        status={seat.status}
                        color={seat.color}
                    />
                </Button>

                <p className={'text-sm text-primary dark:text-white font-bold'}>{seat.seatNumber}</p>
            </div>
        );
    };

    const renderBusMap = (
        customRef?: React.RefObject<HTMLDivElement | null>,
    ) => (
        <aside
            ref={customRef as any}
            className="printable-bus-map main-gap mx-auto flex flex-1 flex-col w-full bg-white p-6 sm:p-8 lg:p-12 shadow-xl dark:bg-sidebar"
        >
            <div className="mx-auto w-2/3 text-center print-header-logo mb-5">
                <img
                    src={
                        seatingHeaderFile
                            ? getLogoSrc(seatingHeaderFile, seatingHeaderVersion)
                            : '/img/riviera-titulo.png'
                    }
                    alt="Título de Planilla de Asientos"
                    className="mx-auto max-h-48 w-full object-contain"
                />
            </div>
            <div className="w-full overflow-x-auto overflow-y-visible">
                <div
                    className={
                        'bus-floors-container main-gap flex flex-col justify-center lg:flex-row-reverse'
                    }
                >
                {/* Primer Piso */}
                <div className={'bus-floor-block basis-1/2 space-y-5'}>
                    <h1
                        className={
                            'text-center font-bold text-primary uppercase dark:text-cyan-500 '
                        }
                    >
                        1er piso
                    </h1>

                    <div
                        className={
                            'mx-auto grid w-fit grid-cols-5 grid-rows-11 '
                        }
                    >
                        <div
                            className={
                                'col-span-5 row-span-2 mx-10 flex items-center justify-between gap-2 py-10'
                            }
                        >
                            <img
                                className={'h-10'}
                                src={isDarkMode ? '/img/timon-claro.svg' : '/img/timon.svg'}
                                alt="timón de bus"
                            />

                            <Divider flexItem orientation={'vertical'} />

                            <img
                                className={'h-10'}
                                src={isDarkMode ? '/img/avatar-claro.svg' : '/img/avatar.svg'}
                                alt="avatar de guía"
                            />
                        </div>

                        {firstFloorSeatsWithReservations.map((seat) => (
                            <React.Fragment key={`floor1-${seat.seatNumber}`}>
                                {seat.seatNumber % 4 === 3 && (
                                    <div className={'opacity-0'} />
                                )}

                                {renderSeat(seat, 1)}
                            </React.Fragment>
                        ))}

                        <div
                            className={
                                'col-span-5 row-span-3 flex items-center justify-center'
                            }
                        >
                            <h2
                                className={
                                    'text-center text-2xl leading-10 font-semibold text-primary dark:text-cyan-500 uppercase'
                                }
                            >
                                {dayjs(formData.date).format('dddd')}
                                <br />
                                {dayjs(formData.date).format('DD [de] MMMM')}
                                <br />
                                {dayjs(formData.departureTime, 'HH:mm')
                                    .format('HH:mm')
                                    .toString() +
                                    '  ' +
                                    dayjs(formData.departureTime, 'HH:mm')
                                        .format('A')
                                        .toString()}
                            </h2>
                        </div>
                    </div>
                </div>

                <Divider orientation={'vertical'} flexItem className="bus-floor-divider" />

                {/* Segundo Piso */}
                <div className={'bus-floor-block basis-1/2 space-y-5'}>
                    <h1
                        className={
                            'text-center font-semibold text-primary uppercase dark:text-cyan-500 '
                        }
                    >
                        2do piso
                    </h1>

                    <div
                        className={
                            'mx-auto grid w-fit grid-cols-5 grid-rows-11'
                        }
                    >
                        {secondFloorSeatsWithReservations.map((seat) => (
                            <React.Fragment key={`floor2-${seat.seatNumber}`}>
                                {seat.seatNumber % 4 === 3 && (
                                    <div className={'opacity-0'} />
                                )}

                                {renderSeat(seat, 2)}
                            </React.Fragment>
                        ))}

                        <div className="relative col-span-2 col-start-4 row-span-2 row-start-10 row-end-12 flex items-center justify-center">
                            <span className="px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 dark:bg-cyan-950/40 dark:border-cyan-500/40 font-bold text-xs tracking-wider uppercase shadow-xs select-none transition-colors">
                                ESCALERA
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </aside>
    );

    const handleCloseETicketModal = () => {
        setOpenETicketModal(false);
        setSelectedTicket(null);
    };

    const handleViewTicket = (ticket: ElectronicTicket) => {
        setSelectedTicket(ticket);
        setOpenETicketModal(true);
    };
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="City Tour - Crear" />

            {/* Estilos para Impresión Directa A4 de la Planilla de Asientos */}
            <style>{`
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 5mm 8mm;
                    }

                    html, body, #app, main, [role="main"], .sidebar-inset {
                        background: #ffffff !important;
                        background-color: #ffffff !important;
                        color: #0f172a !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        height: auto !important;
                    }

                    header, nav, aside:not(.printable-bus-map), [role="navigation"], .no-print, [data-sidebar], .sidebar-inset > header, section {
                        display: none !important;
                    }

                    *, *::before, *::after {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        box-shadow: none !important;
                        text-shadow: none !important;
                    }

                    svg, path, circle, rect, text, img {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        visibility: visible !important;
                        opacity: 1 !important;
                    }

                    /* Reemplazar iconos claros de modo oscuro por versiones oscuras nítidas en papel blanco */
                    img[src*="timon-claro.svg"] {
                        content: url('/img/timon.svg') !important;
                    }
                    img[src*="avatar-claro.svg"] {
                        content: url('/img/avatar.svg') !important;
                    }

                    .printable-bus-map {
                        display: flex !important;
                        flex-direction: column !important;
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 10px !important;
                        box-shadow: none !important;
                        border: none !important;
                        background: #ffffff !important;
                        background-color: #ffffff !important;
                        overflow: visible !important;
                    }

                    .print-header-logo {
                        margin-bottom: 12px !important;
                        text-align: center !important;
                    }

                    .print-header-logo img {
                        max-height: 85px !important;
                        width: auto !important;
                        margin: 0 auto !important;
                    }

                    .bus-floors-container {
                        display: flex !important;
                        flex-direction: row-reverse !important;
                        justify-content: center !important;
                        align-items: flex-start !important;
                        gap: 24px !important;
                        width: 100% !important;
                        margin-top: 10px !important;
                    }

                    .bus-floor-block {
                        flex: 1 1 0% !important;
                        width: 48% !important;
                        max-width: 48% !important;
                    }

                    .bus-floor-divider {
                        display: block !important;
                        height: auto !important;
                        align-self: stretch !important;
                    }

                    h1, h2 {
                        color: #0097a7 !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    p, span {
                        color: #0097a7 !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}</style>

            <Box className="main-gap main-padding flex flex-col justify-center rounded-lg  shadow-lg xl:flex-row">
                {renderBusMap(spreadsheetRef)}

                <aside className={'main-gap flex basis-3/8 flex-col lg:w-full'}>
                    {/* Acciones */}
                    <section
                        className={
                            'flex flex-col gap-10 rounded-md border bg-white p-10 dark:bg-sidebar'
                        }
                    >
                        <h1 className={'text-center font-bold uppercase'}>
                            acciones
                        </h1>

                        <div className="main-gap grid grid-cols-2">
                            <Tooltip
                                title={'Maximizar Planilla'}
                                placement={'top'}
                                className='col-span-2'
                            >
                                <Button
                                    fullWidth
                                    variant={'contained'}
                                    color={'inherit'}
                                    onClick={() =>
                                        setOpenSpreadsheetModal(true)
                                    }
                                    startIcon={<EyeIcon />}
                                >
                                    Maximizar
                                </Button>
                            </Tooltip>
                            <Tooltip
                                title={'Descargar Planilla'}
                                placement={'top'}
                            >
                                <Button
                                    fullWidth
                                    variant={'contained'}
                                    color={'success'}
                                    onClick={handleDownloadSpreadsheet}
                                    startIcon={<DownloadIcon />}
                                >
                                    Descargar
                                </Button>
                            </Tooltip>

                            <Tooltip
                                title={'Limpiar selecciones'}
                                placement={'top'}
                            >
                                <Button
                                    fullWidth
                                    variant={'contained'}
                                    color={'secondary'}
                                    onClick={handleCleanSelectedSeats}
                                    startIcon={<CleaningServicesIcon />}
                                >
                                    Limpiar
                                </Button>
                            </Tooltip>
                        </div>

                        <div className="relative">
                            <Button
                                color={'primary'}
                                startIcon={<EventSeat />}
                                variant={'contained'}
                                onClick={handleMakeReservation}
                                fullWidth
                                className={`mt-auto transition-all duration-300 font-bold ${hasSelectedSeats
                                        ? `animate-pulse-scale ring-4 ring-indigo-500/40 shadow-lg`
                                        : ''
                                    } `}
                            >
                                {hasSelectedSeats
                                    ? `Reservar ${selectedSeatsNumber} ${selectedSeatsNumber === 1
                                        ? 'asiento'
                                        : 'asientos'
                                    }`
                                    : 'Reservar Asientos'}
                            </Button>

                            {hasSelectedSeats && (
                                <div className="pointer-events-none absolute right-10 bottom-0 z-10 animate-cursor-click">
                                    <svg
                                        width="32"
                                        height="32"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="drop-shadow-lg -rotate-[25deg]"
                                    >
                                        <path
                                            d="M3 3L10.07 19.97L12.58 12.58L19.97 10.07L3 3Z"
                                            fill="white"
                                            stroke="black"
                                            strokeWidth="1.5"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Información */}
                    <section className={'main-gap flex flex-col'}>
                        <section
                            className={
                                'space-y-5 rounded-md border bg-white p-10 dark:bg-sidebar'
                            }
                        >
                            <h1 className={'text-center font-bold uppercase'}>
                                información
                            </h1>

                            <SeatLegend
                                selectedSeats={selectedSeatsNumber}
                                soldSeats={soldSeatsNumber}
                                availableSeats={
                                    64 - soldSeatsNumber - selectedSeatsNumber
                                }
                                orientation={'col'}
                            />
                        </section>
                    </section>

                    {/* Configuración */}
                    <section className="flex h-full flex-col justify-center rounded-md border bg-white p-10 dark:bg-sidebar">
                        <div className="flex w-full flex-col gap-10">
                            <h1 className={'text-center font-bold uppercase'}>
                                configuración
                            </h1>

                            <Form onSubmit={handleEditTour} form={form}>
                                <div className={'main-gap grid grid-cols-2'}>
                                    <FormControl className={'col-span-2'}>
                                        <DatePicker
                                            label="Fecha"
                                            defaultValue={dayjs(formData.date)}
                                            value={dayjs(formData.date)}
                                            onChange={(date) => {
                                                updateForm({
                                                    date: dayjs(
                                                        date,
                                                    ).toString(),
                                                });
                                            }}
                                        />
                                    </FormControl>

                                    <FormControl className={'col-span-2'}>
                                        <InputLabel id="driver-select">
                                            Seleccionar Chofer
                                        </InputLabel>

                                        <Select
                                            labelId="driver-select"
                                            label="Seleccionar Chofer"
                                            value={formData.driver?.id || ''}
                                            className={'capitalize'}
                                            onChange={(e) => {
                                                const selectedDriver =
                                                    drivers.find(
                                                        (d) =>
                                                            d.id ===
                                                            e.target.value,
                                                    );

                                                updateForm({
                                                    driver:
                                                        selectedDriver ||
                                                        formData.driver,
                                                });
                                            }}
                                        >
                                            {drivers.map((driver) => (
                                                <MenuItem
                                                    key={driver.id}
                                                    value={driver.id}
                                                    className={'capitalize'}
                                                >
                                                    {driver.firstName +
                                                        ' ' +
                                                        driver.lastName}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>

                                    <FormControl className={'col-span-2'}>
                                        <InputLabel id="guider-select">
                                            Seleccionar Guía
                                        </InputLabel>

                                        <Select
                                            labelId="guider-select"
                                            label="Seleccionar Guía"
                                            value={formData.guider?.id || ''}
                                            className={'capitalize'}
                                            onChange={(e) => {
                                                const selectedGuider =
                                                    guiders.find(
                                                        (g) =>
                                                            g.id ===
                                                            e.target.value,
                                                    );

                                                updateForm({
                                                    guider:
                                                        selectedGuider ||
                                                        formData.guider,
                                                });
                                            }}
                                        >
                                            {guiders.map((guider) => (
                                                <MenuItem
                                                    key={guider.id}
                                                    value={guider.id}
                                                    className={'capitalize'}
                                                >
                                                    {guider.firstName +
                                                        ' ' +
                                                        guider.lastName}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>

                                    <FormControl>
                                        <TimePicker
                                            label="Hora de Salida"
                                            slots={{
                                                openPickerIcon: DepartureBoard,
                                            }}
                                            ampm
                                            value={dayjs(
                                                formData.departureTime,
                                                'HH:mm',
                                            )}
                                            onChange={(time) => {
                                                updateForm({
                                                    departureTime:
                                                        time?.format('HH:mm') ||
                                                        '',
                                                });
                                            }}
                                        />
                                    </FormControl>

                                    <FormControl>
                                        <TimePicker
                                            label="Hora de Llegada"
                                            slots={{
                                                openPickerIcon: DepartureBoard,
                                            }}
                                            ampm
                                            value={dayjs(
                                                formData.arrivalTime,
                                                'HH:mm',
                                            )}
                                            onChange={(time) => {
                                                updateForm({
                                                    arrivalTime:
                                                        time?.format('HH:mm') ||
                                                        '',
                                                });
                                            }}
                                        />
                                    </FormControl>
                                </div>
                            </Form>

                            <Button
                                variant={'contained'}
                                color={'primary'}
                                onClick={handleEditTour}
                                fullWidth
                                startIcon={<SaveIcon />}
                                className="mt-10"
                            >
                                Guardar Cambios
                            </Button>
                        </div>
                    </section>
                </aside>

                {/* Hover Popover: información + acciones */}
                {/* Hover Popover: información + acciones */}
                <Popover
                    id="seat-hover-popover"
                    open={hoverPopoverOpen}
                    anchorEl={hoverPopoverAnchorEl}
                    onClose={handleHoverPopoverForceClose}
                    disableRestoreFocus
                    disableAutoFocus
                    disableScrollLock
                    disableEnforceFocus
                    // Animación de escala 0 → 100 %
                    slots={{
                        transition: Zoom,
                    }}
                    transitionDuration={{
                        enter: 150,
                        exit: 90,
                    }}
                    sx={{
                        pointerEvents: 'none',
                    }}
                    slotProps={{
                        transition: {
                            easing: {
                                enter: 'cubic-bezier(0.22, 1, 0.36, 1)',
                                exit: 'cubic-bezier(0.4, 0, 1, 1)',
                            },
                        },
                        paper: {
                            onMouseEnter: clearHoverPopoverCloseTimer,
                            onMouseLeave: handleHoverPopoverForceClose,
                            sx: {
                                pointerEvents: 'auto',
                                backgroundColor: 'transparent',
                                boxShadow: 'none',
                                overflow: 'visible',
                                borderRadius: 0,
                                outline: 'none',
                                transformOrigin: 'top left',
                                willChange: 'transform, opacity',
                            },
                        },
                    }}
                    anchorOrigin={{
                        vertical: 'bottom',
                        horizontal: 'right',
                    }}
                    transformOrigin={{
                        vertical: 'top',
                        horizontal: 'left',
                    }}
                >
                    {hoverPopoverSeat && (
                        <SeatHoverCardContent
                            seat={hoverPopoverSeat}
                            onViewTicket={() =>
                                handleViewTicketFromHover(hoverPopoverSeat)
                            }
                            onEditReservation={() =>
                                handleEditReservationFromHover(hoverPopoverSeat)
                            }
                            onDeleteReservation={() =>
                                handleDeleteReservation(
                                    hoverPopoverSeat.reservation?.id,
                                )
                            }
                        />
                    )}
                </Popover>

                {/* Modal de boleta electrónica */}
               <CustomModal open={openETicketModal} handleClose={handleCloseETicketModal}>
                <ETicket ticket={selectedTicket} onClose={handleCloseETicketModal}/>
               </CustomModal>

                {/* Modal de reservación */}
                <CustomModal
                    open={openReservationModal}
                    width={'70%'}
                    handleClose={handleCloseReservationModal}
                >
                    <ReservationForm
                        cleanSelectedSeats={handleCleanSelectedSeats}
                        reservation={selectedReservation}
                        selectedSeats={selectedSeats}
                        tour={tour}
                        sellers={sellers}
                        closeModal={handleCloseReservationModal}
                    />
                </CustomModal>

                {/* Modal de planilla */}
                <CustomModal
                    open={openSpreadsheetModal}
                    width={'60%'}
                    handleClose={() => setOpenSpreadsheetModal(false)}
                >
                    {renderBusMap()}
                </CustomModal>
            </Box>
        </AppLayout>
    );
}
