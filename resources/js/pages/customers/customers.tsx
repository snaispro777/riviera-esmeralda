import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import CrudTable from '@/components/crud-table';
import React, { useState } from 'react';
import type {
    BreadcrumbItem,
    Customer,
    Pagination,
    TableHeading,
} from '@/types';
import { customers } from '@/routes';
import { useNotification } from '@/components/ui/notification';
import { string, useForm } from 'react-form-ease';
import {
    Button,
    FormControl,
    Modal,
    TextField,
} from '@mui/material';
import Box from '@mui/material/Box';
import Heading from '@/components/heading';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Clientes',
        href: customers(),
    },
];

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 600,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

type Props = {
    customers: Customer[];
    pagination: Pagination;
};

export default function Customers({
    customers,
    pagination,
}: Props) {
    const { notifyCrud, notifyError } = useNotification();
    const [handleOpenNewRecordModal, setHandleOpenNewRecordModal] =
        useState<boolean>(false);

    const columnas: TableHeading[] = [
        { label: 'ID', key: 'id' },
        { label: 'Nombres', key: 'firstName' },
        { label: 'Apellidos', key: 'lastName' },
        { label: 'DNI', key: 'dni' },
        { label: 'Celular', key: 'cellphone' },
    ];

    const customerForm = useForm({
        data: {
            firstName: '',
            lastName: '',
            dni: '',
            cellphone: '',
        } as Customer,
        validations: {
            firstName: (value) =>
                string(value).required('Campo nombres es Requerido').validate(),
            lastName: (value) =>
                string(value)
                    .required('Campo apellidos es requerido')
                    .validate(),
            dni: (value) =>
                string(value)
                    .required('Campo dni es requerido')
                    .validate(),
            cellphone: (value) =>
                string(value)
                    .required('Campo celular es requerido')
                    .validate(),
        },
    });

    const handleChangePage = (
        event: React.MouseEvent<HTMLButtonElement> | null,
        newPage: number,
    ) => {
        router.get('/clients', {
            page: newPage,
            per_page: pagination.perPage,
        });
    };

    const handleChangeRowsPerPage = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const newPerPage = parseInt(event.target.value, 10);
        router.get('/clients', { page: 1, per_page: newPerPage });
    };

    const handleNewRecordModal = () => {
        customerForm.resetForm();
        setHandleOpenNewRecordModal(true);
    };

    const handleNewOrEditRecord = () => {
        const isValid = customerForm.validateForm();

        if (!isValid) {
            return;
        }

        const customerPayload: Customer = {
            id: customerForm.formData.id,
            firstName: customerForm.formData.firstName,
            lastName: customerForm.formData.lastName,
            dni: customerForm.formData.dni,
            cellphone: customerForm.formData.cellphone,
        };

        const isEditing = !!customerForm.formData.id;
        const method = isEditing ? 'put' : 'post';
        const route = isEditing ? `/clients/${customerForm.formData.id}` : '/customers';

        router[method](route, customerPayload, {
            onSuccess: () => {
                setHandleOpenNewRecordModal(false);
                customerForm.resetForm();
                notifyCrud(isEditing ? 'update' : 'create', 'Cliente');
            },
            onError: (errors) => {
                Object.values(errors).forEach((error) => {
                    notifyError(error);
                });
            },
        });
    };

    const handleEditRecord = (model: any) => {
        const customer = model as Customer;

        customerForm.updateForm({
            id: customer.id,
            firstName: customer.firstName,
            lastName: customer.lastName,
            dni: customer.dni,
            cellphone: customer.cellphone,
        });

        setHandleOpenNewRecordModal(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clientes" />
            <div className={'m-3'}>
                <CrudTable
                    columns={columnas}
                    data={customers}
                    pagination={pagination}
                    extraFunctions={{
                        handleNewRecord: handleNewRecordModal,
                        handleChangePage,
                        handleChangeRowsPerPage,
                        handleEditRecord,
                    }}
                    extraVariables={{
                        routeDeleteRecord: '/customers/id',
                        routeAllRecords: '/customers',
                    }}
                    formData={customerForm.formData}
                />
            </div>
            <Modal
                open={handleOpenNewRecordModal}
                onClose={() => setHandleOpenNewRecordModal(false)}
            >
                <Box sx={style}>
                    <form action="" className={'main-gap flex flex-col'}>
                        <legend>
                            <Heading variant="small" title={customerForm.formData.id ? 'Editar Cliente' : 'Nuevo Cliente'} />
                        </legend>
                        <div className={'main-gap grid grid-cols-2'}>
                            <FormControl>
                                <TextField
                                    label={'Nombres'}
                                    value={customerForm.formData.firstName}
                                    onChange={(e) => {
                                        customerForm.updateForm({
                                            firstName: e.target.value,
                                        });
                                    }}
                                    error={!!customerForm.errors?.firstName}
                                    helperText={customerForm.errors?.firstName}
                                />
                            </FormControl>
                            <FormControl>
                                <TextField
                                    label={'Apellidos'}
                                    value={customerForm.formData.lastName}
                                    onChange={(e) => {
                                        customerForm.updateForm({
                                            lastName: e.target.value,
                                        });
                                    }}
                                    error={!!customerForm.errors?.lastName}
                                    helperText={customerForm.errors?.lastName}
                                />
                            </FormControl>
                            <FormControl>
                                <TextField
                                    label={'DNI'}
                                    value={customerForm.formData.dni}
                                    onChange={(e) => {
                                        customerForm.updateForm({
                                            dni: e.target.value,
                                        });
                                    }}
                                    error={!!customerForm.errors?.dni}
                                    helperText={customerForm.errors?.dni}
                                />
                            </FormControl>
                            <FormControl>
                                <TextField
                                    label={'Celular'}
                                    value={customerForm.formData.cellphone}
                                    onChange={(e) => {
                                        customerForm.updateForm({
                                            cellphone: e.target.value,
                                        });
                                    }}
                                    error={!!customerForm.errors?.cellphone}
                                    helperText={customerForm.errors?.cellphone}
                                />
                            </FormControl>
                        </div>
                        <Button
                            variant={'contained'}
                            fullWidth
                            onClick={handleNewOrEditRecord}
                        >
                            {customerForm.formData.id ? 'Actualizar' : 'Crear'}
                        </Button>
                    </form>
                </Box>
            </Modal>
        </AppLayout>
    );
}
