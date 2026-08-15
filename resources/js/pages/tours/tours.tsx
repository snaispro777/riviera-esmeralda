import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { tours } from '@/routes';
import type { BreadcrumbItem, TableHeading, Notification, Tour, Pagination } from '@/types';
import CrudTable from '@/components/crud-table';
import { cn, formatearFechaAEspaniol, formatearHoraA12 } from '@/lib/utils';
import Swal from 'sweetalert2';
import { useNotification } from '@/components/ui/notification';
import React, { useEffect } from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';
import { Badge } from '@/components/ui/badge';
import { IconButton, Tooltip } from '@mui/material';
import { Edit2, CircleDollarSign, Trash2 } from 'lucide-react';

dayjs.extend(relativeTime);
dayjs.locale('es');

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Tours',
        href: tours(),
    },
];
type Props = {
    tours: Tour[];
    pagination: Pagination;
};

export default function Tours({ tours, pagination }: Props) {
    const { notify } = useNotification();
    const { notification } = usePage().props as { notification?: Notification };

    useEffect(() => {
        if (notification) {
            notify({
                type: notification.type,
                message: notification.message,
            });
        }
    }, [notification, notify]);

    const handleChangePage = (
        event: React.MouseEvent<HTMLButtonElement> | null,
        newPage: number,
    ) => {
        router.get('/tours', { page: newPage, per_page: pagination.perPage });
    };

    const handleChangeRowsPerPage = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const newPerPage = parseInt(event.target.value, 10);
        router.get('/tours', { page: 1, per_page: newPerPage });
    };

    const columnas: TableHeading[] = [
        { label: 'ID', key: 'id' },
        {
            label: 'fecha',
            key: 'date',
            render: (row: any) => {
                const tourDate = dayjs(row.originalDate).startOf('day');
                const today = dayjs().startOf('day');
                const diffDays = today.diff(tourDate, 'day');

                let humanTime = '';
                let variant: 'default' | 'secondary' | 'outline' = 'outline';
                let customClass = '';

                if (diffDays === 0) {
                    humanTime = 'Hoy';
                    variant = 'default';
                    customClass = 'bg-emerald-500 hover:bg-emerald-600 text-white border-transparent';
                } else if (diffDays === 1) {
                    humanTime = 'Ayer';
                    variant = 'default';
                    customClass = 'bg-sky-500 hover:bg-sky-600 text-white border-transparent';
                } else if (diffDays === 2) {
                    humanTime = 'Anteayer';
                    variant = 'default';
                    customClass = 'bg-purple-500 hover:bg-purple-600 text-white border-transparent';
                } else if (diffDays >= 3) {
                    variant = 'default';
                    customClass = 'bg-amber-500 hover:bg-amber-600 text-black border-transparent';
                    humanTime = tourDate.from(today);
                    humanTime = humanTime.charAt(0).toUpperCase() + humanTime.slice(1);
                } else if (diffDays === -1) {
                    humanTime = 'Mañana';
                    variant = 'default';
                    customClass = 'bg-blue-600 hover:bg-blue-700 text-white border-transparent';
                } else {
                    humanTime = tourDate.from(today);
                    humanTime = humanTime.charAt(0).toUpperCase() + humanTime.slice(1);
                }

                return (
                    <div className="flex items-center">
                        {row.date}
                        <Badge
                            variant={variant}
                            className={cn('ml-2 capitalize font-bold', customClass)}
                        >
                            {humanTime}
                        </Badge>
                    </div>
                );
            },
        },
        { label: 'duracion', key: 'duration' },
        { label: 'salida', key: 'departureTime' },
        { label: 'llegada', key: 'arrivalTime' },
    ];

    const formattedTours = tours.map((tour) => ({
        ...tour,
        originalDate: tour.date,
        duration: tour.duration ?? 'No calculado',
        date: formatearFechaAEspaniol(tour.date),
        departureTime: formatearHoraA12(tour.departureTime),
        arrivalTime: tour.arrivalTime
            ? formatearHoraA12(tour.arrivalTime)
            : 'En curso',
    }));

    const handleNewRecord = async () => {
        Swal.fire({
            input: 'time',
            title: '¿Estás seguro de crear un nuevo tour?',
            text: 'Por favor, ingresa la hora de salida del tour.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: '<i class="fa fa-check mr-1"></i>Continuar',
            cancelButtonText: '<i class="fa fa-times mr-1"></i>Cancelar',
        }).then((result) => {
            if (result.isConfirmed) {
                const today = new Date();
                const day = String(today.getDate()).padStart(2, '0');
                const month = String(today.getMonth() + 1).padStart(2, '0');
                const year = today.getFullYear();
                const dateFormatted = `${year}-${month}-${day}`;

                const tourPayload = {
                    date: dateFormatted,
                    departure_time: result.value
                        ? `${result.value}:00`
                        : `${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}:00`,
                    driver_id: null,
                    guider_id: null,
                };
                router.post('/tours', tourPayload);
            }
        });
    };

    const handleEditRecord = (model: any) => {

        const tour = model as Tour;

        router.visit(`/tours/${tour.id}/edit`, {
            method: 'get',
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="City Tour" />
            <div className={'m-3'}>
                <CrudTable
                    columns={columnas}
                    data={formattedTours}
                    extraVariables={{
                        routeNewRecord: 'tours',
                        routeDeleteRecord: '/tours/id',
                        routeEditRecord: 'tours',
                        routeAllRecords: 'tours'
                    }}
                    extraFunctions={{ handleNewRecord, handleChangePage, handleChangeRowsPerPage,
                        handleEditRecord}}
                    pagination={pagination}
                    customActions={(row: any) => (
                        <div className="flex items-center justify-end gap-1.5">
                            <Tooltip title="Ver Comisiones y Retenciones" arrow placement="top">
                                <IconButton
                                    size="small"
                                    onClick={() => router.get(`/tours/${row.id}/commissions`)}
                                >
                                    <CircleDollarSign className="size-4 text-emerald-600 dark:text-emerald-400" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Editar tour" arrow placement="top">
                                <IconButton
                                    size="small"
                                    color="info"
                                    onClick={() => handleEditRecord(row)}
                                >
                                    <Edit2 className="size-4" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Eliminar tour" arrow placement="top">
                                <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => {
                                        Swal.fire({
                                            title: '¿Estás seguro de eliminar este tour?',
                                            text: 'Esta acción no se puede deshacer',
                                            showCancelButton: true,
                                            icon: 'warning',
                                            confirmButtonColor: '#ef4444',
                                            cancelButtonColor: '#64748b',
                                            confirmButtonText: 'Eliminar',
                                            cancelButtonText: 'Cancelar',
                                        }).then((result) => {
                                            if (result.isConfirmed) {
                                                router.delete(`/tours/${row.id}`);
                                            }
                                        });
                                    }}
                                >
                                    <Trash2 className="size-4" />
                                </IconButton>
                            </Tooltip>
                        </div>
                    )}
                />

            </div>
        </AppLayout>
    );
}
