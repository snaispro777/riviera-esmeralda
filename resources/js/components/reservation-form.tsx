import { string, useForm } from 'react-form-ease';
import {
    Box,
    Button,
    FormControl,
    FormHelperText,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Paper,
    Popover,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
} from '@mui/material';
import {
    Add,
    Check,
    CloseRounded,
    ErrorOutline,
    PaletteOutlined,
} from '@mui/icons-material';
import Heading from '@/components/heading';
import DeleteIcon from '@mui/icons-material/Delete';
import React from 'react';
import type {
    Employee,
    Reservation,
    ReservationItem,
    Seat,
    Tour,
} from '@/types';
import { router } from '@inertiajs/react';
import { SketchPicker } from 'react-color';
import { useTheme } from '@mui/material/styles';
import { useNotification } from '@/components/ui/notification';
import SeatIcon from '@/components/seat-icon';

const blinkingStyle = `
        @keyframes blink {
            0%, 50%, 100% { opacity: 1; }
            25%, 75% { opacity: 0.3; }
        }
        .blinking-icon {
            animation: blink 3s infinite;
            color: red;
        }
    `;

interface ReservationFormProps {
    tour: Tour;
    selectedSeats: Seat[];
    sellers: Array<Employee>;
    reservation?: Reservation | null;
    isNewReservation?: boolean;
    closeModal: () => void;
    cleanSelectedSeats: () => void;
}

export default function ReservationForm({
    selectedSeats,
    sellers,
    tour,
    reservation,
    closeModal,
    cleanSelectedSeats,
}: ReservationFormProps) {
    const [tempQuantity, setTempQuantity] = React.useState<number | ''>(
        reservation ? '' : (selectedSeats.length || ''),
    );
    const [tempPrice, setTempPrice] = React.useState<number | ''>('');
    const [reservationItems, setReservationItems] = React.useState<
        ReservationItem[]
    >(reservation?.reservationItems || []);
    const primaryColor = useTheme().palette.primary.main;
    const [idNewItemAutoincrement, setIdNewItemAutoincrement] = React.useState<number>(1);
    const { notify, notifyCrud, notifyError } = useNotification();
    const customerForm = useForm({
        data: {
            firstName:
                reservation?.customerFirstName ||
                reservation?.customer_first_name ||
                reservation?.customer?.firstName ||
                '',
            lastName:
                reservation?.customerLastName ||
                reservation?.customer_last_name ||
                reservation?.customer?.lastName ||
                '',
            dni:
                reservation?.customerDni ||
                reservation?.customer_dni ||
                reservation?.customer?.dni ||
                '',
            cellphone:
                reservation?.customerPhone ||
                reservation?.customer_phone ||
                reservation?.customer?.cellphone ||
                '',
        },
        validations: {
            firstName: (value) =>
                string(value).required('El nombre es requerido').validate(),
            lastName: (value) =>
                string(value).required('El apellido es requerido').validate(),
            dni: (value) =>
                string(value)
                    .required('El DNI es requerido')
                    .numeric('El DNI solo debe contener núms')
                    .validate(),
            cellphone: (value) =>
                string(value)
                    .required('El teléfono es requerido')
                    .numeric('El teléfono solo debe contener números')
                    .validate(),
        },
    });
    // Form 2: Reservation
    const reservationForm = useForm({
        data: {
            seller: reservation?.seller || (sellers && sellers.length > 0 ? sellers[0] : null),
            description: reservation?.description || '',
            tour: tour,
            colorGroup: reservation?.colorGroup || primaryColor,
            reservationItems: reservation?.reservationItems || [],
            reservedSeats: reservation?.reservedSeats || [],
        },
        validations: {
            seller: (value: any) => {
                if (!value || !value.id) {
                    return 'El vendedor es obligatorio';
                }
                return undefined;
            },
            reservationItems: () => {
                const totalSeats = calculateTotalSeats();
                const assignedSeats = getTotalAssignedSeats();

                if (assignedSeats < totalSeats) {
                    return `Faltan asignar precios a ${totalSeats - assignedSeats} asiento(s).`;
                }

                return undefined;
            },
        },
    });
    const handleSubmitNewReservation = () => {
        const isValid =
            customerForm.validateForm() && reservationForm.validateForm();

        if (!isValid) {
            return;
        }

        const reservationItemsPayload = reservationItems.map((item) => ({
            ...item,
            id:
                reservation?.id && item.id && item.id > 0
                    ? item.id
                    : undefined,
        }));

        const reservedSeats = reservation?.id
            ? reservationForm.formData.reservedSeats
            : selectedSeats;

        const payload = {
            customer: customerForm.formData,
            reservation: reservationForm.formData,
            reservedSeats,
            reservationItems: reservationItemsPayload,
        };

        if (reservation && reservation.id) {
            router.put(`/reservations/${reservation.id}`, payload as any, {
                onSuccess: () => {
                    cleanSelectedSeats();
                    closeModal();
                    notifyCrud('update', 'Reservación');
                },
                onError: (errors) => {
                    Object.values(errors).forEach((error) => {
                        notifyError(error);
                    });
                },
            });
        } else {
            router.post('/reservations', payload as any, {
                onSuccess: () => {
                    cleanSelectedSeats();
                    closeModal();
                    notifyCrud('create', 'Reservación');
                },
                onError: (errors) => {
                    Object.values(errors).forEach((error) => {
                        notifyError(error);
                    });
                },
            });
        }
    };

    const calculateTotalSeats = () => {
        return reservation?.reservedSeats.length || selectedSeats.length;
    };

    const getTotalAssignedSeats = () => {
        return reservationItems.reduce((sum, row) => sum + row.quantity, 0);
    };

    const calculateTotalAmount = () => {
        return reservationItems
            .reduce((sum, row) => sum + row.quantity * row.price, 0)
            .toFixed(2);
    };

    const currentQuantity = typeof tempQuantity === 'number' ? tempQuantity : (parseInt(tempQuantity, 10) || 0);
    const currentPrice = typeof tempPrice === 'number' ? tempPrice : (parseFloat(tempPrice) || 0);

    const handleAddPriceRow = () => {
        const quantity = currentQuantity;
        const price = currentPrice;

        if (quantity <= 0 || price <= 0) {
            return;
        }

        const totalAssigned = getTotalAssignedSeats();
        const totalSeats = calculateTotalSeats();

        if (totalAssigned + quantity > totalSeats) {
            return;
        }

        const newItem: ReservationItem = {
            id: idNewItemAutoincrement,
            reservationId: -1,
            quantity,
            price,
            subtotal: quantity * price,
        };

        setReservationItems([...reservationItems, newItem]);
        setTempQuantity('');
        setTempPrice('');
        reservationForm.updateForm({
            reservationItems: [...reservationItems, newItem],
        });
        setIdNewItemAutoincrement((prev => prev + 1))
    };

    const handleDeletePriceRow = (id: number) => {
        setReservationItems(reservationItems.filter((row) => row.id !== id));
    };

    const [colorPickerPopover, setcolorPickerPopover] =
        React.useState<HTMLButtonElement | null>(null);

    const handleCloseColorPickerPopover = () => {
        setcolorPickerPopover(null);
    };

    const open = Boolean(colorPickerPopover);

    const totalSeats = calculateTotalSeats();
    const assignedSeats = getTotalAssignedSeats();
    const remainingSeats = totalSeats - assignedSeats;
    const isEditMode = Boolean(reservation?.id);
    const isExceedingSeats = currentQuantity > remainingSeats;

    const quantityHelperText = isExceedingSeats
        ? isEditMode
            ? 'Excede asientos reservados'
            : 'Excede asientos seleccionados'
        : reservationForm.errors?.reservationItems ||
        `Quedan ${remainingSeats} asiento(s) por registrar`;

    const isQuantityError =
        isExceedingSeats || !!reservationForm.errors?.reservationItems;

    return (
        <div>
            <style>{blinkingStyle}</style>
            <Heading
                title={'Formulario de reserva'}
                description={
                    reservation?.id
                        ? 'Editando una reservación'
                        : 'Crea una reservación'
                }
            />
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                    overflow: 'hidden',
                }}
            >
                <div className="main-gap flex flex-row">
                    <form className={'main-gap flex flex-col'}>
                        {/* Customer Form */}
                        <fieldset className={'main-padding border'}>
                            <legend className={'text-xs font-semibold'}>
                                Datos del Cliente
                            </legend>
                            <div className={'main-gap grid grid-cols-2'}>
                                <FormControl size="small">
                                    <TextField
                                        size={'small'}
                                        autoComplete={'off'}
                                        autoFocus
                                        variant={'outlined'}
                                        label={'Nombres'}
                                        value={customerForm.formData.firstName}
                                        onChange={(e) => {
                                            customerForm.updateForm({
                                                firstName: e.target.value,
                                            });
                                        }}
                                        error={!!customerForm.errors?.firstName}
                                        helperText={
                                            customerForm.errors?.firstName
                                        }
                                        slotProps={{
                                            htmlInput: {
                                                autoComplete: 'off',
                                            },
                                        }}
                                    />
                                </FormControl>
                                <FormControl size="small">
                                    <TextField
                                        size={'small'}
                                        label={'Apellidos'}
                                        value={customerForm.formData.lastName}
                                        onChange={(e) => {
                                            customerForm.updateForm({
                                                lastName: e.target.value,
                                            });
                                        }}
                                        error={!!customerForm.errors?.lastName}
                                        helperText={
                                            customerForm.errors?.lastName
                                        }
                                        slotProps={{
                                            htmlInput: {
                                                autoComplete: 'off',
                                            },
                                        }}
                                    />
                                </FormControl>
                                <FormControl size="small">
                                    <TextField
                                        size={'small'}
                                        autoComplete={'off'}
                                        label={'DNI'}
                                        value={customerForm.formData.dni}
                                        onChange={(e) => {
                                            customerForm.updateForm({
                                                dni: e.target.value,
                                            });
                                        }}
                                        error={!!customerForm.errors?.dni}
                                        helperText={customerForm.errors?.dni}
                                        slotProps={{
                                            htmlInput: {
                                                autoComplete: 'off',
                                            },
                                        }}
                                    />
                                </FormControl>
                                <FormControl size="small">
                                    <TextField
                                        size={'small'}
                                        label={'Teléfono'}
                                        value={customerForm.formData.cellphone}
                                        onChange={(e) => {
                                            customerForm.updateForm({
                                                cellphone: e.target.value,
                                            });
                                        }}
                                        error={!!customerForm.errors?.cellphone}
                                        helperText={
                                            customerForm.errors?.cellphone
                                        }
                                        slotProps={{
                                            htmlInput: {
                                                autoComplete: 'off',
                                            },
                                        }}
                                    />
                                </FormControl>
                            </div>
                        </fieldset>
                        <fieldset
                            className={
                                'main-padding main-gap flex flex-col border'
                            }
                        >
                            <legend className={'text-xs font-semibold'}>
                                Reservación
                            </legend>
                            <FormControl fullWidth size="small">
                                <TextField
                                    size={'small'}
                                    multiline
                                    label={'Descripción'}
                                    value={reservationForm.formData.description}
                                    onChange={(e) => {
                                        reservationForm.updateForm({
                                            description: e.target.value,
                                        });
                                    }}
                                    className={
                                        'rounded border border-gray-300 p-2 text-sm'
                                    }
                                    error={
                                        !!reservationForm.errors?.description
                                    }
                                    helperText={
                                        reservationForm.errors?.description
                                    }
                                />
                            </FormControl>
                            <FormControl fullWidth size="small" error={!!reservationForm.errors?.seller}>
                                <InputLabel
                                    id="seller_id"
                                    sx={{ fontSize: '12px' }}
                                >
                                    Vendedor
                                </InputLabel>
                                <Select
                                    size={'small'}
                                    labelId="seller_id"
                                    id="seller_select"
                                    value={reservationForm.formData.seller?.id ?? ''}
                                    label="Vendedor"
                                    onChange={(e) => {
                                        const selectedId = e.target.value;
                                        const seller = sellers.find(
                                            (s) => String(s.id) === String(selectedId),
                                        ) || null;

                                        reservationForm.updateForm({
                                            seller,
                                        });
                                    }}
                                >
                                    {sellers &&
                                        sellers.map((seller) => (
                                            <MenuItem
                                                key={seller.id}
                                                value={seller.id}
                                            >
                                                {seller.firstName}{' '}
                                                {seller.lastName}
                                            </MenuItem>
                                        ))}
                                </Select>
                                {reservationForm.errors?.seller && (
                                    <FormHelperText error sx={{ fontSize: '0.75rem', mt: 0.5 }}>
                                        {reservationForm.errors.seller}
                                    </FormHelperText>
                                )}
                            </FormControl>
                        </fieldset>
                        <fieldset className="main-padding main-gap mt-2 flex flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
                            <legend className="px-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
                                Color de los asientos
                            </legend>

                            <div className="group flex w-full items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-left">
                                <span className="flex min-w-0 items-center gap-3">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-black/5 bg-white shadow-sm  dark:border-white/10 dark:bg-gray-900">
                                        <SeatIcon
                                            status="RESERVED"
                                            color={
                                                reservationForm.formData
                                                    .colorGroup
                                            }
                                            size={2.15}
                                        />
                                    </span>

                                    <span className="flex min-w-0 flex-col">
                                        <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 dark:text-gray-100">
                                            <PaletteOutlined
                                                sx={{ fontSize: 17 }}
                                            />
                                            Elegir color
                                        </span>

                                        <span className="mt-0.5 font-mono text-xs tracking-wide text-gray-500 dark:text-gray-400">
                                            {reservationForm.formData.colorGroup.toUpperCase()}
                                        </span>
                                    </span>
                                </span>

                                <Button
                                    variant="text"
                                    size={'small'}
                                    color={'inherit'}
                                    className={'cursor-pointer'}
                                    onClick={(event) =>
                                        setcolorPickerPopover(
                                            event.currentTarget,
                                        )
                                    }
                                >
                                    Cambiar
                                </Button>
                            </div>
                        </fieldset>{' '}
                    </form>
                    <div>
                        <fieldset
                            className={
                                'main-padding main-gap flex h-full flex-col border'
                            }
                        >
                            <legend className={'text-xs font-semibold'}>
                                Asientos
                            </legend>
                            <div className={'main-gap flex'}>
                                <FormControl size="small" className={'flex-2'}>
                                    <TextField
                                        disabled={
                                            assignedSeats >= totalSeats
                                        }
                                        size={'small'}
                                        label={'Cantidad'}
                                        type="number"
                                        value={tempQuantity}
                                        placeholder="0"
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '') {
                                                setTempQuantity('');
                                            } else {
                                                const parsed = parseInt(val, 10);
                                                setTempQuantity(isNaN(parsed) ? '' : parsed);
                                            }
                                        }}
                                        slotProps={{
                                            htmlInput: {
                                                min: 0,
                                            },
                                        }}
                                        error={isQuantityError}
                                        helperText={quantityHelperText}
                                    />
                                </FormControl>
                                <FormControl size="small" className={'flex-1'}>
                                    <TextField
                                        disabled={
                                            assignedSeats >= totalSeats
                                        }
                                        error={
                                            currentPrice <= 0 &&
                                            assignedSeats < totalSeats
                                        }
                                        size={'small'}
                                        label={'Precio'}
                                        type="number"
                                        value={tempPrice}
                                        placeholder="0"
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '') {
                                                setTempPrice('');
                                            } else {
                                                const parsed = parseFloat(val);
                                                setTempPrice(isNaN(parsed) ? '' : parsed);
                                            }
                                        }}
                                        slotProps={{
                                            htmlInput: {
                                                min: 0,
                                            },
                                            input: {
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        S/.
                                                    </InputAdornment>
                                                ),
                                                endAdornment: currentPrice <= 0 &&
                                                    assignedSeats < totalSeats && (
                                                        <Box
                                                            className="blinking-icon"
                                                            sx={{
                                                                display: 'flex',
                                                                alignItems:
                                                                    'center',
                                                                ml: 1,
                                                            }}
                                                        >
                                                            <ErrorOutline
                                                                sx={{
                                                                    fontSize:
                                                                        '20px',
                                                                }}
                                                            />
                                                        </Box>
                                                    ),
                                            },
                                        }}
                                    />
                                </FormControl>
                                <div className={'flex-1'}>
                                    <Button
                                        fullWidth
                                        startIcon={<Add />}
                                        color={'success'}
                                        variant={'contained'}
                                        onClick={handleAddPriceRow}
                                    >
                                        Agregar
                                    </Button>
                                </div>
                            </div>

                            {
                                <TableContainer component={Paper}>
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell
                                                    align="left"
                                                    style={{ width: '10%' }}
                                                >
                                                    Cant.
                                                </TableCell>
                                                <TableCell
                                                    align="left"
                                                    style={{ width: '10%' }}
                                                >
                                                    Precio
                                                </TableCell>
                                                <TableCell
                                                    align="center"
                                                    style={{ width: '20%' }}
                                                >
                                                    Subtotal
                                                </TableCell>
                                                <TableCell
                                                    align="center"
                                                    style={{ width: '20%' }}
                                                >
                                                    Eliminar
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {reservationForm.formData
                                                .reservationItems &&
                                                reservationForm.formData
                                                    .reservationItems.length >
                                                0 &&
                                                reservationItems.map((row) => (
                                                    <TableRow key={row.id}>
                                                        <TableCell
                                                            align={'center'}
                                                        >
                                                            {row.quantity}
                                                        </TableCell>
                                                        <TableCell
                                                            align={'center'}
                                                        >
                                                            S/ {row.price}
                                                        </TableCell>
                                                        <TableCell
                                                            align={'center'}
                                                        >
                                                            S/ {row.subtotal}
                                                        </TableCell>
                                                        <TableCell
                                                            align={'center'}
                                                        >
                                                            <Tooltip
                                                                title={
                                                                    'Eliminar'
                                                                }
                                                                arrow
                                                            >
                                                                <Button
                                                                    size={
                                                                        'small'
                                                                    }
                                                                    variant={
                                                                        'text'
                                                                    }
                                                                    color={
                                                                        'error'
                                                                    }
                                                                    onClick={() =>
                                                                        handleDeletePriceRow(
                                                                            row.id!,
                                                                        )
                                                                    }
                                                                >
                                                                    <DeleteIcon />
                                                                </Button>
                                                            </Tooltip>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            {(reservationForm.formData
                                                .reservationItems.length == 0 ||
                                                reservationItems.length ==
                                                0) && (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={4}
                                                            align={'center'}
                                                        >
                                                            Sin items
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            }
                            {reservationItems.length > 0 && (
                                <Box
                                    sx={{
                                        p: 1,
                                        bgcolor: 'primary.lighter',
                                        borderRadius: 1,
                                        textAlign: 'right',
                                        fontWeight: '600',
                                        fontSize: '13px',
                                        color: 'primary.main',
                                    }}
                                >
                                    Total: S/ {calculateTotalAmount()}
                                </Box>
                            )}
                        </fieldset>
                    </div>
                </div>

                <div className={'mt-2 flex justify-end gap-2'}>
                    <Button
                        variant={'contained'}
                        onClick={handleSubmitNewReservation}
                        startIcon={<Check />}
                    >
                        {reservation?.id ? 'Actualizar' : 'Crear'}
                    </Button>
                </div>
            </Box>
            <Popover
                open={open}
                anchorEl={colorPickerPopover}
                onClose={handleCloseColorPickerPopover}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            overflow: 'hidden',
                            borderRadius: '14px',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: '0 18px 45px rgba(15, 23, 42, 0.16)',
                        },
                    },
                }}
            >
                <div className="w-60 bg-white dark:bg-gray-900">
                    <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                        <div>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                                Color del grupo
                            </p>

                            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                Identifica visualmente la reserva
                            </p>
                        </div>

                        <IconButton
                            size="small"
                            onClick={handleCloseColorPickerPopover}
                            aria-label="Cerrar selector de color"
                        >
                            <CloseRounded sx={{ fontSize: 19 }} />
                        </IconButton>
                    </div>

                    <div className="p-3">
                        <SketchPicker
                            color={reservationForm.formData.colorGroup}
                            disableAlpha
                            presetColors={[
                                '#9f64ff',
                                '#437cff',
                                '#0891B2',
                                '#ff9000',
                                '#30f33b',
                                '#EA580C',
                                '#DC2626',
                                '#ff117a',
                                '#f8ff0d',
                            ]}
                            styles={{
                                default: {
                                    picker: {
                                        width: '100%',
                                        padding: 0,
                                        boxShadow: 'none',
                                        background: 'transparent',
                                    },
                                },
                            }}
                            onChange={(colorResult) => {
                                reservationForm.updateForm({
                                    colorGroup: colorResult.hex,
                                });
                            }}
                        />
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 dark:border-gray-800">
                        <div className="flex items-center gap-2">
                            <span
                                className="size-6 rounded-md border border-black/10 shadow-sm"
                                style={{
                                    backgroundColor:
                                        reservationForm.formData.colorGroup,
                                }}
                            />

                            <span className="font-mono text-xs font-semibold text-gray-600 dark:text-gray-300">
                                {reservationForm.formData.colorGroup.toUpperCase()}
                            </span>
                        </div>

                        <Button
                            color={'inherit'}
                            size="small"
                            variant="text"
                            onClick={handleCloseColorPickerPopover}
                        >
                            Listo
                        </Button>
                    </div>
                </div>
            </Popover>
        </div>
    );
}
