import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Swal from 'sweetalert2';
import {
    Button,
    IconButton,
    InputAdornment,
    TablePagination,
    TextField,
    Tooltip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { router } from '@inertiajs/react';
import { Search, Plus, RotateCcw, Edit2, Trash2, Inbox } from 'lucide-react';
import React, { useCallback } from 'react';
import { cn } from '@/lib/utils';
import type { Pagination, TableHeading } from '@/types';
import { useNotification } from '@/components/ui/notification';
import dayjs from 'dayjs';

type ExtraFunctions = {
    handleNewRecord?: () => void;
    handleChangePage: (
        event: React.MouseEvent<HTMLButtonElement> | null,
        newPage: number,
    ) => void;
    handleChangeRowsPerPage: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => void;
    handleEditRecord?: (model: any) => void;
    handleDeleteRecord?: (id: number) => void;
};

type ExtraVariables = {
    routeAllRecords: string;
    routeNewRecord?: string;
    routeDeleteRecord?: string;
    routeEditRecord?: string;
};

type CrudTableProps = {
    columns: TableHeading[];
    data: any[];
    extraFunctions?: ExtraFunctions;
    extraVariables: ExtraVariables;
    pagination: Pagination;
    formData?: any;
    rowStyle?: (row: any) => React.CSSProperties | undefined;
    rowClassName?: (row: any) => string;
    hideNewButton?: boolean;
    hideEditButton?: boolean;
    hideDeleteButton?: boolean;
    customActions?: (row: any) => React.ReactNode;
    searchPlaceholder?: string;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
};

export default function CrudTable({
    columns,
    data,
    extraFunctions,
    pagination,
    extraVariables,
    rowStyle,
    rowClassName,
    hideNewButton = false,
    hideEditButton = false,
    hideDeleteButton = false,
    customActions,
    searchPlaceholder,
    searchValue,
    onSearchChange,
}: CrudTableProps) {
    const [startDate, setStartDate] = React.useState<any>(null);
    const [endDate, setEndDate] = React.useState<any>(null);
    const [searchTerm, setSearchTerm] = React.useState(searchValue || '');
    const [isFiltering, setIsFiltering] = React.useState(false);
    const { notify, notifyDeleteSuccess } = useNotification();

    const handleDeleteRecord = (id: number) => {
        Swal.fire({
            title: '¿Estás seguro de eliminar este registro?',
            text: 'Esta acción no se puede deshacer',
            showCancelButton: true,
            icon: 'warning',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        }).then((result) => {
            if (result.isConfirmed) {
                if (extraVariables?.routeDeleteRecord) {
                    router.delete(
                        extraVariables.routeDeleteRecord.replace('id', String(id)),
                    );
                } else if (extraFunctions?.handleDeleteRecord) {
                    extraFunctions.handleDeleteRecord(id);
                }
                notifyDeleteSuccess();
            }
        });
    };

    const handleFilterByDateRange = useCallback(() => {
        if (!startDate || !endDate) {
            return;
        }

        if (startDate.isAfter(endDate)) {
            notify({
                type: 'error',
                message:
                    'La fecha de inicio no puede ser posterior a la fecha de fin',
            });

            return;
        }

        setIsFiltering(true);

        const params = {
            startDate: startDate.format('YYYY-MM-DD'),
            endDate: endDate.format('YYYY-MM-DD'),
        };

        router.get(extraVariables.routeAllRecords, params, {
            onFinish: () => setIsFiltering(false),
        });
    }, [startDate, endDate, extraVariables, notify]);

    // Aplicar filtro automáticamente cuando ambas fechas estén seleccionadas
    React.useEffect(() => {
        if (startDate && endDate) {
            handleFilterByDateRange();
        }
    }, [startDate, endDate, handleFilterByDateRange]);

    const handleClearFilters = () => {
        setStartDate(null);
        setEndDate(null);
        setSearchTerm('');

        router.get(extraVariables.routeAllRecords, {}, {
            onFinish: () => setIsFiltering(false),
        });
    };

    const filteredData = React.useMemo(() => {
        if (!data || data.length === 0) return [];
        if (!searchTerm.trim()) return data;

        const term = searchTerm.toLowerCase().trim();

        const checkValue = (val: any): boolean => {
            if (val === null || val === undefined) return false;
            if (typeof val === 'string' || typeof val === 'number') {
                return String(val).toLowerCase().includes(term);
            }
            if (typeof val === 'object') {
                return Object.values(val).some((nestedVal) => checkValue(nestedVal));
            }
            return false;
        };

        return data.filter((row) => {
            // Check defined columns first
            const matchesColumn = columns.some((col) => {
                const val = row[col.key];
                if (val !== null && val !== undefined) {
                    return String(val).toLowerCase().includes(term);
                }
                return false;
            });

            if (matchesColumn) return true;

            // Check all properties in row
            return Object.values(row).some((val) => checkValue(val));
        });
    }, [data, columns, searchTerm]);

    const hasActionColumn = Boolean(
        customActions ||
            (!hideEditButton && extraFunctions?.handleEditRecord) ||
            (!hideDeleteButton &&
                (extraVariables?.routeDeleteRecord ||
                    extraFunctions?.handleDeleteRecord)),
    );

    return (
        <div className="flex flex-col gap-4">
            {/* Control Panel / Filters Card */}
            <div className="flex flex-col gap-3.5 rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-[#262626] dark:bg-[#121212]">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        {!hideNewButton && extraFunctions?.handleNewRecord && (
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<Plus className="size-4" />}
                                onClick={extraFunctions.handleNewRecord}
                                className="font-semibold shadow-xs"
                            >
                                Nuevo Registro
                            </Button>
                        )}

                        <Button
                            variant="outlined"
                            color="inherit"
                            startIcon={<RotateCcw className="size-3.5 text-gray-400" />}
                            onClick={handleClearFilters}
                            className="font-medium text-xs text-gray-700 dark:text-gray-300 border-gray-300 dark:border-[#333333] hover:bg-gray-50 dark:hover:bg-[#1e1e1e]"
                        >
                            Limpiar Filtros
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-6 lg:col-span-7">
                        <TextField
                            id="crud-search-input"
                            size="small"
                            placeholder={searchPlaceholder || 'Buscar por cualquier campo (Nombre, DNI, N°, etc)...'}
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                onSearchChange?.(e.target.value);
                            }}
                            fullWidth
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search className="size-4 text-gray-400" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            variant="outlined"
                        />
                    </div>

                    <div className="md:col-span-6 lg:col-span-5 grid grid-cols-2 gap-2">
                        <DatePicker
                            label="Fecha Inicio"
                            value={startDate}
                            onChange={setStartDate}
                            slotProps={{
                                textField: {
                                    size: 'small',
                                    fullWidth: true,
                                },
                            }}
                            maxDate={dayjs()}
                        />
                        <DatePicker
                            label="Fecha Fin"
                            value={endDate}
                            onChange={setEndDate}
                            slotProps={{
                                textField: {
                                    size: 'small',
                                    fullWidth: true,
                                },
                            }}
                            maxDate={dayjs()}
                        />
                    </div>
                </div>
            </div>

            {/* Table Container Card */}
            <TableContainer
                component={Paper}
                elevation={0}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs dark:border-[#262626] dark:bg-[#121212]"
            >
                <Table aria-label="tabla de datos">
                    <TableHead>
                        <TableRow className="bg-gray-100 dark:bg-[#1e1e1e] border-b border-gray-200 dark:border-[#2e2e2e]">
                            {columns.map((column) => (
                                <TableCell
                                    key={column.key}
                                    className="py-3.5 text-[11px] font-bold tracking-wider uppercase text-gray-700 dark:text-gray-300"
                                >
                                    {column.label}
                                </TableCell>
                            ))}
                            {hasActionColumn && (
                                <TableCell
                                    align="right"
                                    className="py-3.5 text-[11px] font-bold tracking-wider uppercase text-gray-700 dark:text-gray-300"
                                >
                                    Acciones
                                </TableCell>
                            )}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {filteredData && filteredData.length > 0 ? (
                            filteredData.map((row, index: number) => (
                                <TableRow
                                    key={row.id || index}
                                    style={rowStyle ? rowStyle(row) : {}}
                                    className={cn(
                                        'group border-b border-gray-100 transition-colors duration-150 hover:bg-gray-50/80 dark:border-[#262626] dark:hover:bg-[#1e1e1e]/60',
                                        rowClassName ? rowClassName(row) : '',
                                    )}
                                >
                                    {columns.map((column) => (
                                        <TableCell key={column.key} className="py-3 font-medium text-slate-800 dark:text-slate-200 text-xs">
                                            {column.render
                                                ? column.render(row)
                                                : String(
                                                      column.key === 'id'
                                                          ? (pagination.currentPage - 1) *
                                                                pagination.perPage +
                                                                index +
                                                                1
                                                          : row[column.key] ?? '',
                                                  )}
                                        </TableCell>
                                    ))}

                                    {hasActionColumn && (
                                        <TableCell align="right" className="py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                {customActions ? (
                                                    customActions(row)
                                                ) : (
                                                    <>
                                                        {!hideEditButton && extraFunctions?.handleEditRecord && (
                                                            <Tooltip title="Editar registro" arrow placement="top">
                                                                <IconButton
                                                                    size="small"
                                                                    color="info"
                                                                    onClick={() =>
                                                                        extraFunctions.handleEditRecord!(row)
                                                                    }
                                                                    className="hover:bg-blue-50 dark:hover:bg-blue-950/40"
                                                                >
                                                                    <Edit2 className="size-3.5" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}
                                                        {!hideDeleteButton &&
                                                            (extraVariables?.routeDeleteRecord ||
                                                                extraFunctions?.handleDeleteRecord) && (
                                                                <Tooltip title="Eliminar registro" arrow placement="top">
                                                                    <IconButton
                                                                        size="small"
                                                                        color="error"
                                                                        onClick={() => handleDeleteRecord(row.id)}
                                                                        className="hover:bg-red-50 dark:hover:bg-red-950/40"
                                                                    >
                                                                        <Trash2 className="size-3.5" />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            )}
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length + (hasActionColumn ? 1 : 0)}
                                    align="center"
                                    className="py-12"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2 text-gray-400">
                                        <Inbox className="size-10 stroke-1 text-gray-300 dark:text-gray-600" />
                                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                            No se encontraron registros coincidentes
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {pagination && (
                    <div className="border-t border-gray-200 px-2 dark:border-gray-800">
                        <TablePagination
                            component="div"
                            count={pagination.total}
                            page={pagination.currentPage - 1}
                            onPageChange={(event, newPage) => {
                                extraFunctions?.handleChangePage?.(event, newPage + 1);
                            }}
                            rowsPerPage={pagination.perPage}
                            onRowsPerPageChange={(event) => {
                                extraFunctions?.handleChangeRowsPerPage?.(event);
                            }}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            labelRowsPerPage="Filas por página:"
                        />
                    </div>
                )}
            </TableContainer>
        </div>
    );
}
