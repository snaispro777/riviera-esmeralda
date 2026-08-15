import React from 'react';
import type { Seat } from '@/types';
import EventSeatRoundedIcon from '@mui/icons-material/EventSeatRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';

import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';

type SeatHoverCardContentProps = {
    seat: Seat;
    onEditReservation?: () => void;
    onDeleteReservation?: () => void;
    onViewTicket?: () => void;
};


export default function SeatHoverCardContent({
    seat,
    onEditReservation,
    onDeleteReservation,
    onViewTicket,
}: SeatHoverCardContentProps) {
    const sellerName = seat.seller
        ? `${seat.seller.firstName} ${seat.seller.lastName}`.trim()
        : 'Sin vendedor';

    const seatColor = seat.color || '#0891B2';
    const hasActions = Boolean(onEditReservation || onDeleteReservation || onViewTicket);

    const stopEvent = (
        event: React.MouseEvent<HTMLButtonElement>,
        callback?: () => void,
    ) => {
        event.preventDefault();
        event.stopPropagation();
        callback?.();
    };

    return (
        <Box

            className="relative inline-flex w-fit max-w-xs overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.32)] ring-1 ring-slate-950/[0.03]"
        >
            {/* Indicador de color */}
            <div
                className="w-1 shrink-0"
                style={{ backgroundColor: seatColor }}
            />

            <div className="flex flex-col p-2.5">
                {/* Información del asiento y vendedor */}
                <div className="flex items-center gap-2.5">
                    {/* Icono del asiento */}
                    <div
                        className="relative flex size-10 shrink-0 items-center justify-center rounded-xl border border-black/[0.06] shadow-[0_4px_10px_-5px_rgba(15,23,42,0.35)]"
                        style={{
                            backgroundColor: `${seatColor}18`,
                            color: seatColor,
                        }}
                    >
                        <EventSeatRoundedIcon sx={{ fontSize: 21 }} />

                        <span
                            className="absolute -right-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full border-2 border-white text-[7px] font-black text-white shadow-sm"
                            style={{ backgroundColor: seatColor }}
                        >
                            {seat.seatNumber}
                        </span>
                    </div>

                    {/* Datos */}
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <h3 className="text-[13px] leading-none font-extrabold whitespace-nowrap text-slate-900">
                                Asiento {seat.seatNumber}
                            </h3>

                            <span
                                className="size-1.5 shrink-0 rounded-full"
                                style={{ backgroundColor: seatColor }}
                            />
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <div className="flex shrink-0 items-center gap-1 text-[8px] font-semibold whitespace-nowrap text-slate-500">
                                <LayersOutlinedIcon sx={{ fontSize: 11 }} />
                                Piso {seat.floorNumber}
                            </div>

                            <span className="h-3 w-px shrink-0 bg-slate-200" />

                            <div
                                className="flex max-w-36 min-w-0 items-center gap-1"
                                title={sellerName}
                            >
                                <PersonOutlineRoundedIcon
                                    sx={{
                                        fontSize: 12,
                                        flexShrink: 0,
                                        color: '#94A3B8',
                                    }}
                                />

                                <span className="line-clamp-2 text-[8px] leading-tight font-semibold text-slate-600">
                                    {sellerName}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Acciones debajo de la información */}
                {hasActions && (
                    <div className="mt-2 flex items-center gap-1.5 border-t border-slate-100 pt-2">
                        {onViewTicket && (
                            <Tooltip
                                title="Ver boleta electrónica"
                                placement="bottom"
                                arrow
                            >
                                <Button
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                    aria-label="Ver boleta electrónica"
                                    onClick={(event) =>
                                        stopEvent(event, onViewTicket)
                                    }
                                    startIcon={<ReceiptLongRoundedIcon sx={{ fontSize: 13 }} />}
                                    sx={{ textTransform: 'none', fontSize: '0.75rem', px: 1, minWidth: 0, flex: 1 }}
                                >
                                    Boleta
                                </Button>
                            </Tooltip>
                        )}

                        {onEditReservation && (
                            <Tooltip
                                title="Editar reservación"
                                placement="bottom"
                                arrow
                            >
                                <Button
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                    aria-label="Editar reservación"
                                    onClick={(event) =>
                                        stopEvent(event, onEditReservation)
                                    }
                                    startIcon={<EditRoundedIcon sx={{ fontSize: 13 }} />}
                                    sx={{ textTransform: 'none', fontSize: '0.75rem', px: 1, minWidth: 0, flex: 1 }}
                                >
                                    Editar
                                </Button>
                            </Tooltip>
                        )}

                        {onDeleteReservation && (
                            <Tooltip
                                title="Eliminar reservación"
                                placement="bottom"
                                arrow
                            >
                                <Button
                                    size="small"
                                    color="error"
                                    variant="outlined"
                                    aria-label="Eliminar reservación"
                                    onClick={(event) =>
                                        stopEvent(event, onDeleteReservation)
                                    }
                                    startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 13 }} />}
                                    sx={{ textTransform: 'none', fontSize: '0.75rem', px: 1, minWidth: 0, flex: 1 }}
                                >
                                    Eliminar
                                </Button>
                            </Tooltip>
                        )}
                    </div>
                )}
            </div>
        </Box>
    );
}
