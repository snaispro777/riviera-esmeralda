import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import CrudTable from '@/components/crud-table';
import React, { useState } from 'react';
import type {
    BreadcrumbItem,
    Employee,
    EmployeeType,
    Pagination,
    TableHeading,
} from '@/types';
import { employees } from '@/routes';
import { useNotification } from '@/components/ui/notification';
import { string, useForm } from 'react-form-ease';
import {
    Button,
    FormControl,
    FormHelperText,
    InputLabel,
    MenuItem,
    Modal,
    Select,
    TextField,
} from '@mui/material';
import Box from '@mui/material/Box';
import Heading from '@/components/heading';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Empleados',
        href: employees(),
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
    employees: Employee[];
    pagination: Pagination;
    employeeTypes: EmployeeType[];
};

export default function Employees({
    employees,
    pagination,
    employeeTypes,
}: Props) {
    const { notifyCrud, notifyError } = useNotification();
    const [handleOpenNewRecordModal, setHandleOpenNewRecordModal] =
        useState<boolean>(false);

    const columnas: TableHeading[] = [
        { label: 'ID', key: 'id' },
        { label: 'nombres', key: 'firstName' },
        { label: 'apellidos', key: 'lastName' },
        { label: 'dni', key: 'dni' },
        { label: 'celular', key: 'cellphone' },
        { label: 'correo electrónico', key: 'email' },
        { label: 'tipo de empleado', key: 'employeeTypeName' },
        { label: 'retención empresa (S/)', key: 'companyRetention' },
    ];

    const employeeForm = useForm({
        data: {
            firstName: '',
            lastName: '',
            dni: '',
            cellphone: '',
            email: '',
            employeeTypeId: '',
            companyRetention: 0,
        } as Employee,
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
                    .numeric('Campo dni debe ser numérico')
                    .validate(),
            cellphone: (value) =>
                string(value)
                    .required('Campo celular es requerido')
                    .numeric('Campo celular debe ser numérico')
                    .validate(),
            email: (value) =>
                string(value).required('Campo correo es requerido').validate(),
            employeeTypeId: (value) => string(value).required('Campo tipo de empleado es requerido').validate(),
        },
    });

    const handleChangePage = (
        event: React.MouseEvent<HTMLButtonElement> | null,
        newPage: number,
    ) => {
        router.get('/employees', {
            page: newPage,
            per_page: pagination.perPage,
        });
    };

    const handleChangeRowsPerPage = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const newPerPage = parseInt(event.target.value, 10);
        router.get('/employees', { page: 1, per_page: newPerPage });
    };

    const isGuider =
        String(employeeForm.formData.employeeTypeId) === '1' ||
        employeeTypes.find(
            (t) => String(t.id) === String(employeeForm.formData.employeeTypeId),
        )?.name?.toUpperCase() === 'GUÍA';

    const formattedEmployees = employees.map((emp) => ({
        ...emp,
        companyRetention:
            String(emp.employeeTypeId) === '1' ||
                (emp as any).employeeTypeName?.toUpperCase() === 'GUÍA' ||
                (emp as any).employeeType?.name?.toUpperCase() === 'GUÍA'
                ? 'N/A'
                : emp.companyRetention,
    }));

    const handleNewRecordModal = () => {
        setHandleOpenNewRecordModal(true);
    };
    const handleNewOrEditRecord = () => {
        const isValid = employeeForm.validateForm();

        if (!isValid) {
            return;
        }

        const employeePayload: Employee = {
            id: employeeForm.formData.id,
            firstName: employeeForm.formData.firstName,
            lastName: employeeForm.formData.lastName,
            dni: employeeForm.formData.dni,
            cellphone: employeeForm.formData.cellphone,
            email: employeeForm.formData.email,
            employeeTypeId: employeeForm.formData.employeeTypeId,
            companyRetention: isGuider ? 0 : Number(employeeForm.formData.companyRetention || 0),
        };

        const isEditing = !!employeeForm.formData.id;
        const method = isEditing ? 'put' : 'post';
        const route = isEditing ? `/employees/${employeeForm.formData.id}` : '/employees';

        router[method](route, employeePayload, {
            onSuccess: () => {
                setHandleOpenNewRecordModal(false);
                employeeForm.resetForm();
                notifyCrud(isEditing ? 'update' : 'create', 'Empleado');
            },
            onError: (errors) => {
                setHandleOpenNewRecordModal(false);
                Object.values(errors).forEach((error) => {
                    notifyError(error);
                });
            },
        });
    };
    const handleEditRecord = (model: any) => {
        const employee = model as Employee;

        employeeForm.updateForm({
            id: employee.id,
            firstName: employee.firstName,
            lastName: employee.lastName,
            dni: employee.dni,
            cellphone: employee.cellphone,
            email: employee.email,
            employeeTypeId: employee.employeeTypeId,
            companyRetention: employee.companyRetention ?? 0,
        });

        setHandleOpenNewRecordModal(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="City Tour" />
            <div className={'m-3'}>
                <CrudTable
                    columns={columnas}
                    data={formattedEmployees}
                    pagination={pagination}
                    extraFunctions={{
                        handleNewRecord: handleNewRecordModal,
                        handleChangePage,
                        handleChangeRowsPerPage,
                        handleEditRecord,
                    }}
                    extraVariables={{
                        routeDeleteRecord: '/employees/id',
                        routeAllRecords: '/employees',
                    }}
                    formData={employeeForm.formData}
                />
            </div>
            <Modal
                open={handleOpenNewRecordModal}
                onClose={() => setHandleOpenNewRecordModal(false)}
            >
                <Box sx={style}>
                    <form action="" className={'main-gap flex flex-col'}>
                        <legend>
                            <Heading variant="small" title="Nuevo empleado" />
                        </legend>
                        <div className={'main-gap grid grid-cols-2'}>
                            <FormControl
                                className={'col-span-2'}
                                error={!!employeeForm.errors?.employeeTypeId}
                            >
                                <InputLabel>Tipo de Empleado</InputLabel>
                                <Select
                                    label={'Tipo de Empleado'}
                                    value={employeeForm.formData.employeeTypeId}
                                    onChange={(e) => {
                                        const selectedTypeId = e.target.value;
                                        const selectedTypeIsGuider =
                                            String(selectedTypeId) === '1' ||
                                            employeeTypes.find(
                                                (t) => String(t.id) === String(selectedTypeId),
                                            )?.name?.toUpperCase() === 'GUÍA';

                                        employeeForm.updateForm({
                                            employeeTypeId: selectedTypeId,
                                            companyRetention: selectedTypeIsGuider ? 0 : employeeForm.formData.companyRetention,
                                        });
                                    }}
                                >
                                    {employeeTypes.map((employeeType) => (
                                        <MenuItem
                                            key={employeeType.id}
                                            value={employeeType.id}
                                        >
                                            {employeeType.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                                <FormHelperText>
                                    {employeeForm.errors?.employeeTypeId}
                                </FormHelperText>
                            </FormControl>
                            {!isGuider && (
                                <FormControl className={'col-span-2'}>
                                    <TextField
                                        label={'Retención Empresa por Asiento (S/)'}
                                        type={'number'}
                                        value={employeeForm.formData.companyRetention}
                                        onChange={(e) => {
                                            employeeForm.updateForm({
                                                companyRetention: e.target.value as any,
                                            });
                                        }}
                                        error={!!employeeForm.errors?.companyRetention}
                                        helperText={
                                            employeeForm.errors?.companyRetention ||
                                            'Monto fijo en soles retenido por la empresa por cada asiento vendido'
                                        }
                                    />
                                </FormControl>
                            )}
                            <FormControl>
                                <TextField
                                    label={'Nombres'}
                                    value={employeeForm.formData.firstName}
                                    onChange={(e) => {
                                        employeeForm.updateForm({
                                            firstName: e.target.value,
                                        });
                                    }}
                                    error={!!employeeForm.errors?.firstName}
                                    helperText={employeeForm.errors?.firstName}
                                />
                            </FormControl>
                            <FormControl>
                                <TextField
                                    label={'Apellidos'}
                                    value={employeeForm.formData.lastName}
                                    onChange={(e) => {
                                        employeeForm.updateForm({
                                            lastName: e.target.value,
                                        });
                                    }}
                                    error={!!employeeForm.errors?.lastName}
                                    helperText={employeeForm.errors?.lastName}
                                />
                            </FormControl>
                            <FormControl>
                                <TextField
                                    label={'N° de Celular'}
                                    value={employeeForm.formData.cellphone}
                                    onChange={(e) => {
                                        employeeForm.updateForm({
                                            cellphone: e.target.value,
                                        });
                                    }}
                                    error={!!employeeForm.errors?.cellphone}
                                    helperText={employeeForm.errors?.cellphone}
                                />
                            </FormControl>
                            <FormControl>
                                <TextField
                                    label={'DNI'}
                                    value={employeeForm.formData.dni}
                                    onChange={(e) => {
                                        employeeForm.updateForm({
                                            dni: e.target.value,
                                        });
                                    }}
                                    error={!!employeeForm.errors?.dni}
                                    helperText={employeeForm.errors?.dni}
                                />
                            </FormControl>
                            <FormControl className={'col-span-2'}>
                                <TextField
                                    value={employeeForm.formData.email}
                                    onChange={(e) => {
                                        employeeForm.updateForm({
                                            email: e.target.value,
                                        });
                                    }}
                                    label={'Correo Electronico'}
                                    error={!!employeeForm.errors?.email}
                                    helperText={employeeForm.errors?.email}
                                />
                            </FormControl>

                        </div>
                        <Button
                            variant={'contained'}
                            fullWidth
                            onClick={handleNewOrEditRecord}
                        >
                            {employeeForm.formData.id ? 'Actualizar' : 'Crear'}
                        </Button>
                    </form>
                </Box>
            </Modal>
        </AppLayout>
    );
}
