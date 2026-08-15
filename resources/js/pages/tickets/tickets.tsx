import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import React, { useState } from 'react';
import {
    Button,
    Tooltip,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CrudTable from '@/components/crud-table';
import ETicket from '@/components/e-ticket';
import CustomModal from '@/components/ui/custom-modal';
import type { BreadcrumbItem, ElectronicTicket, Pagination, TableHeading } from '@/types';
import { Badge } from '@/components/ui/badge';
import dayjs from 'dayjs';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Boletas Electrónicas',
        href: '/tickets',
    },
];

interface TicketsPageProps {
    tickets: ElectronicTicket[];
    pagination: Pagination;
    filters?: {
        search?: string;
    };
}

export default function TicketsPage({ tickets, pagination }: TicketsPageProps) {
    const [selectedTicket, setSelectedTicket] = useState<ElectronicTicket | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const handleChangePage = (
        event: React.MouseEvent<HTMLButtonElement> | null,
        newPage: number,
    ) => {
        router.get('/tickets', {
            page: newPage,
            per_page: pagination.perPage,
        });
    };

    const handleChangeRowsPerPage = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const newPerPage = parseInt(event.target.value, 10);
        router.get('/tickets', { page: 1, per_page: newPerPage });
    };

    const handleViewTicket = (ticket: ElectronicTicket) => {
        setSelectedTicket(ticket);
        setModalOpen(true);
    };

    const columnas: TableHeading[] = [
        { label: 'ID', key: 'id' },
        {
            label: 'N° Boleta',
            key: 'fullTicketNumber',
            render: (row: ElectronicTicket) => (
                <span className="font-bold text-primary">
                    {row.series}-{row.number}
                </span>
            ),
        },
        {
            label: 'Cliente',
            key: 'customerName',
            render: (row: ElectronicTicket) => row.customerName || 'Cliente General',
        },
        {
            label: 'DNI / RUC',
            key: 'customerDni',
            render: (row: ElectronicTicket) => row.customerDni || 'N/A',
        },
        {
            label: 'Fecha Emisión',
            key: 'issuedAtFormatted',
            render: (row: ElectronicTicket) =>
                row.issuedAt ? dayjs(row.issuedAt).format('DD/MM/YYYY HH:mm') : '-',
        },
        {
            label: 'Vendedor',
            key: 'sellerName',
            render: (row: ElectronicTicket) => row.sellerName || '-',
        },
        {
            label: 'Total (S/)',
            key: 'totalAmountFormatted',
            render: (row: ElectronicTicket) => `S/ ${Number(row.totalAmount || 0).toFixed(2)}`,
        },
        {
            label: 'Estado',
            key: 'status',
            render: (row: ElectronicTicket) => (
                <Badge variant="default" color='primary' className="bg-green-500 font-bold">
                    {row.status === 'ISSUED' ? 'EMITIDO' : row.status}
                </Badge>
            ),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Boletas Electrónicas" />

            <div className={'m-3'}>
                <CrudTable
                    columns={columnas}
                    data={tickets}
                    pagination={pagination}
                    extraVariables={{
                        routeAllRecords: '/tickets',
                    }}
                    extraFunctions={{
                        handleChangePage,
                        handleChangeRowsPerPage,
                    }}
                    hideNewButton={true}
                    hideEditButton={true}
                    hideDeleteButton={true}
                    searchPlaceholder="Buscar por N° Boleta, DNI o Cliente..."
                    customActions={(row: ElectronicTicket) => (
                        <Tooltip title="Ver Boleta (Solo lectura)">
                            <Button
                                size="small"
                                variant="contained"
                                color="primary"
                                startIcon={<VisibilityIcon fontSize="small" />}
                                onClick={() => handleViewTicket(row)}
                            >
                                Ver Boleta
                            </Button>
                        </Tooltip>
                    )}
                />
            </div>

            <CustomModal open={modalOpen} handleClose={() => setModalOpen(false)}>
                <ETicket ticket={selectedTicket} onClose={() => setModalOpen(false)} />
            </CustomModal>
        </AppLayout>
    );
}
