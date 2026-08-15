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
                    <td style="padding: 3px 0; text-align: center; vertical-align: top; font-weight: 700;">${item.quantity}</td>
                    <td style="padding: 3px 2px; vertical-align: top; word-break: break-word; font-weight: 600;">Pasaje Tour / Transporte Turístico</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top; white-space: nowrap; font-weight: 600;">${Number(item.price).toFixed(2)}</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top; font-weight: 800; white-space: nowrap;">${Number(item.subtotal).toFixed(2)}</td>
                </tr>
            `,
                    )
                    .join('')
                : `
                <tr>
                    <td style="padding: 3px 0; text-align: center; vertical-align: top; font-weight: 700;">1</td>
                    <td style="padding: 3px 2px; vertical-align: top; word-break: break-word; font-weight: 600;">Servicio de Reserva de Tour Turístico</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top; white-space: nowrap; font-weight: 600;">${totalAmount}</td>
                    <td style="padding: 3px 0; text-align: right; vertical-align: top; font-weight: 800; white-space: nowrap;">${totalAmount}</td>
                </tr>
            `;

        const policiesHtml = policiesList.map((p: string) => `<p style="margin-bottom: 2px;">${p}</p>`).join('');

        return `
            <div class="ticket-block">
                <div class="header">
                    <h1>${companyName}</h1>
                    <p class="font-bold">R.U.C. N° ${companyRuc}</p>
                    <p>${companyAddress}</p>
                    <p>Tel: ${companyPhone}</p>
                </div>

                <div class="divider-solid"></div>

                <div class="ticket-title-box">
                    <h2>TICKET DE VENTA Y RESERVA</h2>
                    <h3>${ticket.series} - ${ticket.number}</h3>
                    <p class="copy-tag">[ ${copyLabel} ]</p>
                </div>

                <div class="divider-dashed"></div>

                <div class="info-section">
                    <div class="info-row">
                        <span class="info-label">FECHA EMISIÓN:</span>
                        <span class="info-val">${ticket.issuedAt ? dayjs(ticket.issuedAt).format('DD/MM/YYYY HH:mm') : '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">FECHA TOUR:</span>
                        <span class="info-val font-bold">${tourDate ? dayjs(tourDate).format('DD/MM/YYYY') : '-'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">HORA SALIDA:</span>
                        <span class="info-val font-bold">${departureTimeFormatted}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">CLIENTE:</span>
                        <span class="info-val uppercase font-bold">${customerName}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">DNI / RUC:</span>
                        <span class="info-val">${customerDni}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">TELÉFONO:</span>
                        <span class="info-val">${customerPhone}</span>
                    </div>
                    ${seatsNumbers ? `
                    <div class="info-row">
                        <span class="info-label">ASIENTO(S):</span>
                        <span class="info-val font-bold">N° ${seatsNumbers}</span>
                    </div>
                    ` : ''}
                    <div class="info-row">
                        <span class="info-label">VENDEDOR:</span>
                        <span class="info-val uppercase">${sellerName}</span>
                    </div>
                </div>

                <div class="divider-dashed"></div>

                <table class="items-table">
                    <thead>
                        <tr>
                            <th style="width: 14%; text-align: center;">CANT</th>
                            <th style="width: 44%; text-align: left;">DESCRIPCIÓN</th>
                            <th style="width: 21%; text-align: right;">P.UNIT</th>
                            <th style="width: 21%; text-align: right;">TOTAL</th>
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
                        <span class="info-label">ESTADO PAGO:</span>
                        <span class="info-val font-bold">PAGADO (EFECTIVO)</span>
                    </div>
                </div>

                <div class="divider-dashed"></div>

                <div class="footer">
                    <p class="footer-title">POLÍTICAS DEL SERVICIO:</p>
                    <div class="policies-list">
                        ${policiesList.map((p: string) => `<p class="policy-item">${p}</p>`).join('')}
                    </div>
                    <p class="footer-thanks">¡Gracias por su preferencia!</p>
                </div>
            </div>
        `;
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank', 'width=420,height=800');
        if (!printWindow) return;

        const html = `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <title>Ticket ${ticket.series}-${ticket.number}</title>
                    <style>
                        @page {
                            size: 58mm auto;
                            margin: 0;
                        }
                        @media print {
                            html, body {
                                width: 58mm;
                                margin: 0 auto;
                                padding: 0;
                            }
                            body {
                                padding: 2mm 1mm;
                            }
                        }
                        * {
                            box-sizing: border-box;
                            margin: 0;
                            padding: 0;
                        }
                        body {
                            font-family: Arial, "Helvetica Neue", Helvetica, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                            font-size: 10.5px;
                            font-weight: 600;
                            color: #000000 !important;
                            background-color: #ffffff;
                            width: 58mm;
                            max-width: 58mm;
                            margin: 0 auto;
                            padding: 2mm 1mm;
                            line-height: 1.25;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                            -webkit-font-smoothing: antialiased;
                            text-rendering: optimizeLegibility;
                            word-wrap: break-word;
                        }
                        .ticket-block {
                            padding-bottom: 2mm;
                        }
                        .text-center { text-align: center; }
                        .text-right { text-align: right; }
                        .font-bold { font-weight: 800 !important; }
                        .uppercase { text-transform: uppercase; }

                        .divider-dashed {
                            border-top: 1.5px dashed #000000;
                            margin: 5px 0;
                        }
                        .divider-solid {
                            border-top: 1.5px solid #000000;
                            margin: 5px 0;
                        }

                        .header {
                            text-align: center;
                            margin-bottom: 4px;
                        }
                        .header h1 {
                            font-size: 13px;
                            font-weight: 900;
                            text-transform: uppercase;
                            line-height: 1.15;
                            margin-bottom: 2px;
                            letter-spacing: 0.2px;
                        }
                        .header p {
                            font-size: 9.5px;
                            font-weight: 700;
                            line-height: 1.25;
                        }

                        .ticket-title-box {
                            text-align: center;
                            padding: 2px 0;
                        }
                        .ticket-title-box h2 {
                            font-size: 11.5px;
                            font-weight: 900;
                            letter-spacing: 0.3px;
                        }
                        .ticket-title-box h3 {
                            font-size: 14px;
                            font-weight: 900;
                            letter-spacing: 0.8px;
                            margin: 1px 0;
                        }
                        .copy-tag {
                            font-size: 10px;
                            font-weight: 800;
                            margin-top: 1px;
                        }

                        .info-section {
                            font-size: 10.5px;
                            line-height: 1.3;
                        }
                        .info-row {
                            display: flex;
                            justify-content: space-between;
                            align-items: flex-start;
                            margin-bottom: 2px;
                            gap: 4px;
                        }
                        .info-label {
                            font-weight: 800;
                            font-size: 10px;
                            flex-shrink: 0;
                        }
                        .info-val {
                            font-weight: 700;
                            font-size: 10.5px;
                            text-align: right;
                            word-break: break-word;
                        }

                        .items-table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 10px;
                            margin: 4px 0;
                            table-layout: fixed;
                        }
                        .items-table th {
                            font-weight: 800;
                            border-bottom: 1.5px solid #000000;
                            padding-bottom: 3px;
                            font-size: 9.5px;
                        }
                        .items-table td {
                            padding: 3px 0;
                            vertical-align: top;
                        }

                        .totals-section {
                            font-size: 11px;
                        }
                        .totals-final {
                            display: flex;
                            justify-content: space-between;
                            font-size: 13px;
                            font-weight: 900;
                            padding: 4px 0;
                            border-top: 2px solid #000000;
                            border-bottom: 2px solid #000000;
                        }

                        .footer {
                            margin-top: 6px;
                            line-height: 1.35;
                        }
                        .footer-title {
                            text-align: center;
                            font-size: 10.5px;
                            font-weight: 900 !important;
                            margin-bottom: 3px;
                            text-transform: uppercase;
                            letter-spacing: 0.2px;
                        }
                        .policies-list {
                            text-align: left;
                            font-size: 10px;
                            padding: 0 1mm;
                        }
                        .policy-item {
                            font-weight: 800 !important;
                            color: #000000 !important;
                            margin-bottom: 3px;
                            line-height: 1.3;
                        }
                        .footer-thanks {
                            text-align: center;
                            font-size: 11px;
                            font-weight: 900 !important;
                            text-transform: uppercase;
                            margin-top: 6px;
                            letter-spacing: 0.3px;
                        }
                    </style>
                </head>
                <body>
                    ${generateTicketBodyHtml('CLIENTE')}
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
            {/* Simulación del Ticket Térmico (58mm) */}
            <Box className="flex justify-center bg-slate-100 p-4 -mx-6 mb-4">
                <Box
                    sx={{
                        width: '100%',
                        maxWidth: '260px',
                        bgcolor: '#ffffff',
                        color: '#000000',
                        p: 2.5,
                        fontFamily: "Arial, 'Helvetica Neue', Helvetica, sans-serif",
                        fontSize: '10.5px',
                        lineHeight: 1.3,
                        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
                        border: '1px solid #cbd5e1',
                        borderRadius: '4px',
                    }}
                >
                    {/* Encabezado */}
                    <Box className="text-center mb-2">
                        <Typography className="font-black uppercase text-[12.5px] leading-tight text-black tracking-tight">
                            {companyName}
                        </Typography>
                        <Typography className="text-[9.5px] font-bold text-black">
                            R.U.C. N° {companyRuc}
                        </Typography>
                        <Typography className="text-[9px] font-semibold text-black leading-tight">
                            {companyAddress}
                        </Typography>
                        <Typography className="text-[9px] font-semibold text-black leading-tight">
                            Tel: {companyPhone}
                        </Typography>
                    </Box>

                    <div className="border-t-2 border-solid border-black my-2" />

                    {/* Título de Boleta */}
                    <Box className="text-center py-0.5">
                        <Typography className="text-[11px] font-black text-black leading-tight">
                            TICKET DE VENTA Y RESERVA
                        </Typography>
                        <Typography className="text-[13.5px] font-black text-black tracking-wider leading-tight">
                            {ticket.series} - {ticket.number}
                        </Typography>
                        <Typography className="text-[9.5px] font-bold text-black mt-0.5">
                            [ CLIENTE ]
                        </Typography>
                    </Box>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Datos del Tour, Embarque y Cliente */}
                    <Box className="space-y-1 text-[10px] text-black">
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">FECHA EMISIÓN:</span>
                            <span className="text-right truncate font-semibold">{ticket.issuedAt ? dayjs(ticket.issuedAt).format('DD/MM/YYYY HH:mm') : '-'}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">FECHA TOUR:</span>
                            <span className="font-bold text-right">{tourDate ? dayjs(tourDate).format('DD/MM/YYYY') : '-'}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">HORA SALIDA:</span>
                            <span className="font-bold text-right">{departureTimeFormatted}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">CLIENTE:</span>
                            <span className="uppercase text-right font-bold break-words">{customerName}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">DNI / RUC:</span>
                            <span className="text-right font-semibold">{customerDni}</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">TELÉFONO:</span>
                            <span className="text-right font-semibold">{customerPhone}</span>
                        </div>
                        {seatsNumbers && (
                            <div className="flex justify-between gap-1">
                                <span className="font-extrabold shrink-0">ASIENTO(S):</span>
                                <span className="font-black text-right">N° {seatsNumbers}</span>
                            </div>
                        )}
                        <div className="flex justify-between gap-1">
                            <span className="font-extrabold shrink-0">VENDEDOR:</span>
                            <span className="uppercase text-right font-semibold">{sellerName}</span>
                        </div>
                    </Box>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Tabla de Items */}
                    <table className="w-full text-[9.5px] text-black table-fixed">
                        <thead>
                            <tr className="border-b border-solid border-black">
                                <th className="text-center font-black pb-1 w-[14%]">CANT</th>
                                <th className="text-left font-black pb-1 w-[44%]">DESCRIPCIÓN</th>
                                <th className="text-right font-black pb-1 w-[21%]">P.UNIT</th>
                                <th className="text-right font-black pb-1 w-[21%]">TOTAL</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dashed divide-slate-300">
                            {reservationItems && reservationItems.length > 0 ? (
                                reservationItems.map((item: any, index: number) => (
                                    <tr key={item.id || index}>
                                        <td className="text-center py-1 font-bold align-top">{item.quantity}</td>
                                        <td className="text-left py-1 align-top break-words font-semibold">Pasaje Tour / Transporte Turístico</td>
                                        <td className="text-right py-1 align-top whitespace-nowrap font-semibold">S/{Number(item.price).toFixed(2)}</td>
                                        <td className="text-right py-1 font-bold align-top whitespace-nowrap">S/{Number(item.subtotal).toFixed(2)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td className="text-center py-1 font-bold align-top">1</td>
                                    <td className="text-left py-1 align-top break-words font-semibold">Servicio Reserva Tour Turístico</td>
                                    <td className="text-right py-1 align-top whitespace-nowrap font-semibold">S/{totalAmount}</td>
                                    <td className="text-right py-1 font-bold align-top whitespace-nowrap">S/{totalAmount}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Totales */}
                    <Box className="space-y-0.5 text-black">
                        <div className="flex justify-between font-black text-[12.5px] py-1 border-t-2 border-black border-b-2 border-black my-1">
                            <span>TOTAL A PAGAR:</span>
                            <span>S/ {totalAmount}</span>
                        </div>
                    </Box>

                    <Box className="space-y-0.5 text-[10px] text-black mt-1.5">
                        <div className="flex justify-between">
                            <span className="font-bold">ESTADO PAGO:</span>
                            <span className="font-black">PAGADO (EFECTIVO)</span>
                        </div>
                    </Box>

                    <div className="border-t border-dashed border-black my-2" />

                    {/* Políticas del Servicio */}
                    <Box className="mt-2 text-black leading-tight">
                        <p className="font-black text-center text-[10.5px] mb-1.5 uppercase">POLÍTICAS DEL SERVICIO:</p>
                        <div className="text-left text-[9.5px] font-extrabold space-y-1 px-1">
                            {policiesList.map((policy: string, idx: number) => (
                                <p key={idx}>{policy}</p>
                            ))}
                        </div>
                        <p className="font-black text-center uppercase pt-2 text-[10.5px]">¡Gracias por su preferencia!</p>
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
