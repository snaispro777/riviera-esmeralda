import React, { useState } from 'react';
import { Button, IconButton } from '@mui/material';
import { Add, Close } from '@mui/icons-material';
import { usePage } from '@inertiajs/react';

interface ReceiptItem {
    id: number;
    quantity: number;
    description: string;
    unitPrice: number;
}

export default function SalesReceipt() {
    const pageProps = usePage().props as any;
    const company = pageProps.company;

    const [storeName] = useState(company?.name || 'RIVIERA ESMERALDA TOUR');
    const [owner] = useState(company?.ownerName || 'William Daikat Shaatu');
    const [businessType] = useState(company?.businessType || 'Servicios Turísticos y Transporte');
    const [storeAddress] = useState(company?.address || 'Av. Principal S/N, Tacna - Perú');
    const [phone] = useState(company?.phone || '(+51) 929 284 153');
    const [ruc] = useState(company?.ruc || '20601234567');
    const [receiptNumber] = useState('0001');

    const [customerName, setCustomerName] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [customerDNI, setCustomerDNI] = useState('');

    const [items, setItems] = useState<ReceiptItem[]>([
        { id: 1, quantity: 1, description: 'Pasaje de Tour Turístico', unitPrice: 0 },
    ]);

    const handleAddItem = () => {
        setItems([
            ...items,
            {
                id: Math.max(...items.map((i) => i.id), 0) + 1,
                quantity: 1,
                description: '',
                unitPrice: 0,
            },
        ]);
    };

    const handleDeleteItem = (id: number) => {
        setItems(items.filter((item) => item.id !== id));
    };

    const handleItemChange = (id: number, field: string, value: any) => {
        setItems(
            items.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          [field]:
                              field === 'description'
                                  ? value
                                  : parseFloat(value) || 0,
                      }
                    : item,
            ),
        );
    };

    const calculateTotal = () => {
        return items
            .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
            .toFixed(2);
    };

    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();

    return (
        <div>
            <div className="sales-receipt-container mx-auto w-[21cm] bg-white p-[0.8cm] shadow-lg">
                {/* Encabezado minimalista */}
                <div className="mb-3 border-b-2 border-cyan-600 pb-2.5">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <h1 className="m-0 text-xl font-bold text-cyan-600">
                                {storeName}
                            </h1>
                            <p className="my-0.5 text-[10px] font-medium text-slate-500">
                                {owner}
                            </p>
                            <p className="m-0 text-[8px] text-slate-400">
                                {businessType}
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="inline-block rounded bg-cyan-600 px-2.5 py-1.5 text-white">
                                <p className="m-0 text-[9px] font-semibold tracking-wider">
                                    BOLETA DE VENTA
                                </p>
                                <p className="mt-0.5 mb-0 text-xs font-bold">
                                    N° {receiptNumber}
                                </p>
                            </div>
                            <p className="mt-1 text-[8px] text-slate-500">
                                RUC: {ruc}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Datos del negocio */}
                <div className="mb-3 grid grid-cols-2 gap-2 text-[9px] text-slate-600">
                    <div>
                        <p className="mb-0.5">
                            <span className="font-semibold text-slate-800">
                                Dir.:
                            </span>{' '}
                            {storeAddress}
                        </p>
                        <p className="m-0">
                            <span className="font-semibold text-slate-800">
                                Tel.:
                            </span>{' '}
                            {phone}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="ml-auto mb-0.5 grid w-[85px] grid-cols-3 gap-[1px]">
                            <div className="border border-cyan-600 p-1 text-center text-[8px] font-semibold text-cyan-600">
                                {day}
                            </div>
                            <div className="border border-cyan-600 p-1 text-center text-[8px] font-semibold text-cyan-600">
                                {month}
                            </div>
                            <div className="border border-cyan-600 p-1 text-center text-[8px] font-semibold text-cyan-600">
                                {year}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Datos del cliente */}
                <div className="mb-3 border-y border-slate-200 py-1.5">
                    <div className="grid grid-cols-3 gap-2 text-[9px]">
                        <div>
                            <label className="mb-0.5 block text-[8px] font-semibold text-slate-800">
                                Señor(es):
                            </label>
                            <input
                                type="text"
                                value={customerName}
                                onChange={(e) =>
                                    setCustomerName(e.target.value)
                                }
                                className="w-full border-x-0 border-t-0 border-b border-cyan-600 py-0.5 text-[9px] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-0.5 block text-[8px] font-semibold text-slate-800">
                                D.N.I. / RUC:
                            </label>
                            <input
                                type="text"
                                value={customerDNI}
                                onChange={(e) => setCustomerDNI(e.target.value)}
                                className="w-full border-x-0 border-t-0 border-b border-cyan-600 py-0.5 text-[9px] focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-0.5 block text-[8px] font-semibold text-slate-800">
                                Dirección:
                            </label>
                            <input
                                type="text"
                                value={customerAddress}
                                onChange={(e) =>
                                    setCustomerAddress(e.target.value)
                                }
                                className="w-full border-x-0 border-t-0 border-b border-cyan-600 py-0.5 text-[9px] focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Tabla de productos */}
                <div className="mb-3">
                    <table className="w-full border-collapse text-[9px]">
                        <thead>
                            <tr className="bg-cyan-600 text-white">
                                <th className="w-[7%] p-1 text-center font-semibold">
                                    Cant.
                                </th>
                                <th className="w-[55%] p-1 text-left font-semibold">
                                    Descripción
                                </th>
                                <th className="w-[18%] p-1 text-right font-semibold">
                                    P. Unit.
                                </th>
                                <th className="w-[20%] p-1 text-right font-semibold">
                                    Importe
                                </th>
                                <th className="w-[5%] p-1 text-center font-semibold">
                                    X
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id} className="border-b border-slate-100">
                                    <td className="p-0.5 text-center">
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) =>
                                                handleItemChange(
                                                    item.id,
                                                    'quantity',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border-none text-center text-[9px] focus:outline-none"
                                        />
                                    </td>
                                    <td className="p-0.5">
                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={(e) =>
                                                handleItemChange(
                                                    item.id,
                                                    'description',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border-none text-[9px] focus:outline-none"
                                        />
                                    </td>
                                    <td className="p-0.5 text-right">
                                        <input
                                            type="number"
                                            value={item.unitPrice}
                                            onChange={(e) =>
                                                handleItemChange(
                                                    item.id,
                                                    'unitPrice',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full border-none text-right text-[9px] focus:outline-none"
                                        />
                                    </td>
                                    <td className="p-0.5 text-right font-semibold text-cyan-600">
                                        S/{' '}
                                        {(
                                            item.quantity * item.unitPrice
                                        ).toFixed(2)}
                                    </td>
                                    <td className="p-0.5 text-center">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() =>
                                                handleDeleteItem(item.id)
                                            }
                                        >
                                            <Close sx={{ fontSize: 12 }} />
                                        </IconButton>
                                    </td>
                                </tr>
                            ))}
                            <tr>
                                <td colSpan={5} className="p-1 text-center">
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="primary"
                                        startIcon={<Add />}
                                        onClick={handleAddItem}
                                        sx={{ my: 0.5, textTransform: 'none' }}
                                    >
                                        Agregar
                                    </Button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* Total y Footer */}
                <div className="mb-3 grid grid-cols-3 gap-3">
                    <div />
                    <div />
                    <div className="text-right">
                        <div className="rounded border-l-4 border-cyan-600 bg-slate-50 p-2">
                            <p className="mb-0.5 text-[8px] font-semibold text-slate-500">
                                TOTAL
                            </p>
                            <p className="m-0 text-lg font-bold text-cyan-600">
                                S/ {calculateTotal()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Firma y Observaciones */}
                <div className="mb-1.5 grid grid-cols-2 gap-6">
                    <div className="text-center">
                        <div className="mb-0.5 h-6 border-t border-slate-400" />
                        <p className="m-0 text-[8px] font-semibold text-slate-700">
                            Firma del Cliente
                        </p>
                    </div>
                    <div className="text-center">
                        <p className="mb-1.5 text-[10px] font-semibold text-cyan-600">
                            ✓ CANCELADO
                        </p>
                        <div className="h-4.5" />
                    </div>
                </div>

                {/* Footer minimalista */}
                <div className="border-t border-slate-200 pt-1.5 text-center">
                    <p className="mb-0.5 text-[7px] font-medium text-slate-400">
                        Impresión Autorizada | Serie 001 DEL 001 AL 100
                    </p>
                    <p className="m-0 text-[7px] font-medium text-slate-400">
                        Aut. 9977668023 | Válido según normativa SUNAT
                    </p>
                </div>
            </div>
        </div>
    );
}
