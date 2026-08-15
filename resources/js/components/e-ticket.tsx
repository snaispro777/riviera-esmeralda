import React from 'react';
import {
    IconButton,
    Button,
    Box,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CustomModal from '@/components/ui/custom-modal';
import type { ElectronicTicket } from '@/types';
import dayjs from 'dayjs';
import Heading from './heading';
import { Printer, X } from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface ETicketProps {
    ticket: ElectronicTicket | null;
    onClose?: () => void;
}

export default function ETicket({
    ticket,
    onClose,
}: ETicketProps) {
    const pageProps = usePage().props as any;
    const company = pageProps.company;

    const companyName = company?.businessName || company?.name || 'RIVIERA ESMERALDA S.A.C.';
    const companyRuc = company?.ruc || '20601234567';
    const companyAddress = company?.address || 'Av. Principal S/N - Tacna, Perú';
    const companyPhone = [company?.phone, company?.secondaryPhone].filter(Boolean).join(' / ') || '(052) 42-1234 / 998 877 665';
    const rawPolicies = company?.receiptPolicies || "- Presentar DNI físico al abordar el bus.\n- Presentarse 15 minutos antes de la salida.\n- En caso de inasistencia (No Show) no aplica devolución de importe.";
    const policiesList = rawPolicies.split('\n').filter((p: string) => p.trim().length > 0);

    if (!ticket) return null;

    const reservation = ticket.reservation;
    const customerName =
        ticket.customerName ||
        (reservation
            ? `${reservation.customerFirstName || reservation.customer_first_name || ''} ${reservation.customerLastName || reservation.customer_last_name || ''}`.trim()
            : '') ||
        'Cliente General';

    const customerDni =
        ticket.customerDni ||
        reservation?.customerDni ||
        reservation?.customer_dni ||
        'N/A';

    const customerPhone =
        ticket.customerPhone ||
        reservation?.customerPhone ||
        reservation?.customer_phone ||
        'N/A';

    const sellerName =
        ticket.sellerName ||
        (reservation?.seller
            ? `${reservation.seller.firstName || (reservation.seller as any).first_name || ''} ${reservation.seller.lastName || (reservation.seller as any).last_name || ''}`.trim()
            : '') ||
        'General';

    const tourDate =
        ticket.tourDate ||
        (reservation as any)?.tourDate ||
        reservation?.tour?.date ||
        '';

    const departureTimeRaw =
        (reservation as any)?.tourDepartureTime ||
        reservation?.tour?.departureTime ||
        (reservation as any)?.tour?.departure_time ||
        '';

    const departureTimeFormatted = departureTimeRaw
        ? dayjs(`2026-01-01 ${departureTimeRaw}`).format('hh:mm A')
        : 'Por confirmar';

    const reservedSeats =
        reservation?.reservedSeats ||
        (reservation as any)?.reserved_seats ||
        [];

    const seatsNumbers = reservedSeats.length > 0
        ? reservedSeats.map((s: any) => s.seatNumber || s.seat_number).filter(Boolean).sort((a: number, b: number) => a - b).join(', ')
        : null;

    const reservationItems =
        reservation?.reservationItems ||
        (reservation as any)?.reservation_items ||
        (ticket as any).reservationItems ||
        [];

    const totalAmount = Number(
        ticket.totalAmount || reservation?.totalSellingPrice || 0,
    ).toFixed(2);

    const generateTicketBodyHtml = (copyLabel: string) => {
        const itemsTableHtml =
            reservationItems && reservationItems.length > 0
                ? reservationItems
                    .map(
                        (item: any) => `
                <tr>
                    <td style="padding: 3px 0; text-align: center; vertical-align: top;">${item.quantity}</td>
                    <td style="padding: 3px 0; vertical-align: top;">Pasaje Tour / Transporte Turístico</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top;">${Number(item.price).toFixed(2)}</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top; font-weight: bold;">${Number(item.subtotal).toFixed(2)}</td>
                </tr>
            `,
                    )
                    .join('')
                : `
                <tr>
                    <td style="padding: 3px 0; text-align: center; vertical-align: top;">1</td>
                    <td style="padding: 3px 0; vertical-align: top;">Servicio de Reserva de Tour Turístico</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top;">${totalAmount}</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top; font-weight: bold;">${totalAmount}</td>
                </tr>
            `;

        const policiesHtml = policiesList.map((p: string) => `<p>${p}</p>`).join('');

        return `
            <div class="ticket-block">
                <div class="header">
                    <h1>${companyName}</h1>
                    <p class="font-bold">R.U.C. N° ${companyRuc}</p>
                    <p>${companyAddress}</p>
                    <p>Teléfonos: ${companyPhone}</p>
                </div>

                <div class="divider-double"></div>

                <div class="ticket-title-box">
                    <h2>TICKET DE VENTA Y RESERVA</h2>
                    <h3>${ticket.series} - ${ticket.number}</h3>
                    <p class="copy-tag">[ ${copyLabel} ]</p>
                </div>

                <div class="divider-dashed"></div>

                <div class="info-section">
                    <div class="info-row">
                        <span class="info-label">FECHA EMISIÓN:</span>
                        <span>${ticket.issuedAt ? dayjs(ticket.issuedAt).format('DD/MM/YYYY HH:mm') : '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">FECHA TOUR:</span>
                        <span class="font-bold">${tourDate ? dayjs(tourDate).format('DD/MM/YYYY') : '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">HORA SALIDA:</span>
                        <span class="font-bold">${departureTimeFormatted}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">CLIENTE:</span>
                        <span class="uppercase font-bold">${customerName}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">DNI / RUC:</span>
                        <span>${customerDni}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">TELÉFONO:</span>
                        <span>${customerPhone}</span>
                    </div>
                    ${seatsNumbers ? `
                    <div class="info-row">
                        <span class="info-label">ASIENTO(S):</span>
                        <span class="font-bold">N° ${seatsNumbers}</span>
                    </div>
                    ` : ''}
                </div>

                <div class="divider-dashed"></div>

                <table class="items-table">
                    <thead>
                        <tr>
                            <th style="width: 12%; text-align: center;">CANT</th>
                            <th style="width: 48%; text-align: left;">DESCRIPCIÓN</th>
                            <th style="width: 20%; text-align: right;">P.UNIT</th>
                            <th style="width: 20%; text-align: right;">TOTAL</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsTableHtml}
                    </tbody>
                </table>

                <div class="divider-dashed"></div>

                <div class="totals-section">
                    <div class="totals-final">
                        <span>TOTAL A PAGAR:</span>
                        <span>S/ ${totalAmount}</span>
                    </div>
                </div>

                <div class="info-section" style="margin-top: 5px;">
                    <div class="info-row">
                        <span>ESTADO PAGO:</span>
                        <span class="font-bold">PAGADO (EFECTIVO)</span>
                    </div>
                </div>

                <div class="divider-dashed"></div>

                <div class="footer">
                    <p class="font-bold" style="margin-bottom: 2px;">POLÍTICAS DEL SERVICIO:</p>
                    ${policiesHtml}
                    <p class="font-bold uppercase" style="margin-top: 5px;">¡Gracias por su preferencia!</p>
                </div>
            </div>
        `;
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank', 'width=400,height=800');
        if (!printWindow) return;

        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <title>Ticket ${ticket.series}-${ticket.number}</title>
                    <style>
                        @page {
                            size: 80mm auto;
                            margin: 0;
                        }
                        @media print {
                            body {
                                width: 78mm;
                                margin: 0 auto;
                                padding: 0;
                            }
                        }
                        * {
                            box-sizing: border-box;
                            margin: 0;
                            padding: 0;
                        }
                        body {
                            font-family: 'Courier New', Courier, monospace, sans-serif;
                            font-size: 11px;
                            color: #000000;
                            background-color: #ffffff;
                            width: 78mm;
                            margin: 0 auto;
                            padding: 4mm 2mm;
                            line-height: 1.3;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                        }
                        .ticket-block {
                            padding-bottom: 4mm;
                        }
                        .text-center { text-align: center; }
                        .text-right { text-align: right; }
                        .font-bold { font-weight: bold; }
                        .uppercase { text-transform: uppercase; }

                        .divider-dashed {
                            border-top: 1px dashed #000000;
                            margin: 5px 0;
                        }
                        .divider-double {
                            border-top: 3px double #000000;
                            margin: 5px 0;
                        }
                        .tear-line {
                            text-align: center;
                            font-size: 9px;
                            font-weight: bold;
                            margin: 15px 0;
                            border-top: 1px dashed #000000;
                            padding-top: 4px;
                        }

                        .header {
                            text-align: center;
                            margin-bottom: 4px;
                        }
                        .header h1 {
                            font-size: 12px;
                            font-weight: bold;
                            text-transform: uppercase;
                            line-height: 1.2;
                            margin-bottom: 2px;
                        }
                        .header p {
                            font-size: 10px;
                        }

                        .ticket-title-box {
                            text-align: center;
                            padding: 2px 0;
                        }
                        .ticket-title-box h2 {
                            font-size: 12px;
                            font-weight: bold;
                        }
                        .ticket-title-box h3 {
                            font-size: 14px;
                            font-weight: bold;
                            letter-spacing: 1px;
                        }
                        .copy-tag {
                            font-size: 11px;
                            font-weight: bold;
                            margin-top: 2px;
                        }

                        .info-section {
                            font-size: 10px;
                        }
                        .info-row {
                            display: flex;
                            justify-content: space-between;
                            margin-bottom: 1.5px;
                        }
                        .info-label {
                            font-weight: bold;
                        }

                        .items-table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 10px;
                            margin: 4px 0;
                        }
                        .items-table th {
                            font-weight: bold;
                            border-bottom: 1px dashed #000000;
                            padding-bottom: 3px;
                            font-size: 9px;
                        }

                        .totals-section {
                            font-size: 11px;
                        }
                        .totals-final {
                            display: flex;
                            justify-content: space-between;
                            font-size: 13px;
                            font-weight: bold;
                            padding: 3px 0;
                            border-top: 1.5px solid #000000;
                            border-bottom: 1.5px solid #000000;
                        }

                        .footer {
                            text-align: center;
                            font-size: 9px;
                            margin-top: 6px;
                            line-height: 1.25;
                        }
                    </style>
                </head>
                <body>
                    ${generateTicketBodyHtml('CLIENTE')}
                    <div class="tear-line">- - - - - - CORTAR AQUÍ - - - - - -</div>
                    ${generateTicketBodyHtml('CONTROL / ARCHIVO')}
                    <script>
                        window.onload = function() {
                            window.focus();
                            setTimeout(function() {
                                window.print();
                            }, 250);
                        };
                    </script>
                </body>
            </html>
        `;

        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
    };

    return (
        <div>
            <Heading
                title={'Boleta Electrónica'}
            />
            {/* Simulación del Ticket Térmico (80mm) */}
            <Box className="flex justify-center bg-slate-100 p-4 -mx-6 mb-4">
                <Box
                    sx={{
                        width: '100%',
                        maxWidth: '315px',
                        bgcolor: '#ffffff',
                        color: '#000000',
                        p: 2.5,
                        fontFamily: "'Courier New', Courier, monospace, sans-serif",
                        fontSize: '11px',
                        lineHeight: 1.35,
                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
                        border: '1px solid #cbd5e1',
                        borderRadius: '4px',
                    }}
                >
                    {/* Encabezado */}
                    <Box className="text-center mb-2">
                        <Typography className="font-extrabold uppercase text-[12px] leading-tight font-mono text-black">
                            {companyName}
                        </Typography>
                        <Typography className="text-[10px] font-bold font-mono text-black">
                            R.U.C. N° {companyRuc}
                        </Typography>
                        <Typography className="text-[10px] font-mono text-black">
                            {companyAddress}
                        </Typography>
                        <Typography className="text-[10px] font-mono text-black">
                            Teléfonos: {companyPhone}
                        </Typography>
                    </Box>

                    <div className="border-t-2 border-dashed border-black my-2" />

                    {/* Título de Boleta */}
                    <Box className="text-center py-0.5">
                        <Typography className="text-[11px] font-bold font-mono text-black">
                            TICKET DE VENTA Y RESERVA
                        </Typography>
                        <Typography className="text-[13px] font-extrabold font-mono text-black tracking-wider">
                            {ticket.series} - {ticket.number}
                        </Typography>
                    </Box>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Datos del Tour, Embarque y Cliente */}
                    <Box className="space-y-1 text-[10px] font-mono text-black">
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">FECHA EMISIÓN:</span>
                            <span>{ticket.issuedAt ? dayjs(ticket.issuedAt).format('DD/MM/YYYY HH:mm') : '-'}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">FECHA TOUR:</span>
                            <span className="font-bold">{tourDate ? dayjs(tourDate).format('DD/MM/YYYY') : '-'}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">HORA SALIDA:</span>
                            <span className="font-bold">{departureTimeFormatted}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">CLIENTE:</span>
                            <span className="uppercase text-right font-bold">{customerName}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">DNI / RUC:</span>
                            <span>{customerDni}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">TELÉFONO:</span>
                            <span>{customerPhone}</span>
                        </div>
                        {seatsNumbers && (
                            <div className="flex justify-between gap-1">
                                <span className="font-bold shrink-0">ASIENTO(S):</span>
                                <span className="font-bold">N° {seatsNumbers}</span>
                            </div>
                        )}
                        <div className="flex justify-between gap-1">
                            <span className="font-bold shrink-0">VENDEDOR:</span>
                            <span className="uppercase text-right">{sellerName}</span>
                        </div>
                    </Box>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Tabla de Items */}
                    <table className="w-full text-[10px] font-mono text-black">
                        <thead>
                            <tr className="border-b border-dashed border-black">
                                <th className="text-center font-bold pb-1 w-[12%]">CANT</th>
                                <th className="text-left font-bold pb-1 w-[48%]">DESCRIPCIÓN</th>
                                <th className="text-right font-bold pb-1 w-[20%]">P.UNIT</th>
                                <th className="text-right font-bold pb-1 w-[20%]">TOTAL</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dashed divide-slate-200">
                            {reservationItems && reservationItems.length > 0 ? (
                                reservationItems.map((item: any, index: number) => (
                                    <tr key={item.id || index}>
                                        <td className="text-center py-1 font-bold align-top">{item.quantity}</td>
                                        <td className="text-left py-1 align-top">Pasaje Tour / Transporte Turístico</td>
                                        <td className="text-right py-1 align-top">S/{Number(item.price).toFixed(2)}</td>
                                        <td className="text-right py-1 font-bold align-top">S/{Number(item.subtotal).toFixed(2)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td className="text-center py-1 font-bold align-top">1</td>
                                    <td className="text-left py-1 align-top">Servicio Reserva Tour Turístico</td>
                                    <td className="text-right py-1 align-top">S/{totalAmount}</td>
                                    <td className="text-right py-1 font-bold align-top">S/{totalAmount}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Totales */}
                    <Box className="space-y-1 text-[11px] font-mono text-black">
                        <div className="flex justify-between font-extrabold text-[12px] pt-1 border-t-2 border-black border-b pb-1 my-1">
                            <span>TOTAL A PAGAR:</span>
                            <span>S/ {totalAmount}</span>
                        </div>
                    </Box>

                    <Box className="space-y-0.5 text-[10px] font-mono text-black mt-1">
                        <div className="flex justify-between">
                            <span>ESTADO PAGO:</span>
                            <span className="font-bold">PAGADO (EFECTIVO)</span>
                        </div>
                    </Box>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Políticas del Servicio */}
                    <Box className="text-center text-[9px] font-mono text-black space-y-0.5 leading-tight">
                        <p className="font-bold mb-1">POLÍTICAS DEL SERVICIO:</p>
                        {policiesList.map((policy: string, idx: number) => (
                            <p key={idx}>{policy}</p>
                        ))}
                        <p className="font-bold uppercase pt-1">¡Gracias por su preferencia!</p>
                    </Box>
                </Box>
            </Box>
            <div className='flex gap-2 justify-end mt-4'>
                <Button variant="outlined" color="inherit" onClick={onClose} endIcon={<X />}>
                    Cerrar
                </Button>
                <Button variant="contained" color="primary" onClick={handlePrint} endIcon={<Printer />}>
                    Imprimir
                </Button>
            </div>
        </div>
    );
}
