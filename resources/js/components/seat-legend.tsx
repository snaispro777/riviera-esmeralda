import React from 'react';
import { CircleOutlined } from '@mui/icons-material';
import CircleIcon from '@mui/icons-material/Circle';

interface SeatLegendProps {
    orientation: 'row' | 'col';
    availableSeats: number;
    selectedSeats: number;
    soldSeats: number;
}
export default function SeatLegend({ orientation, availableSeats, soldSeats, selectedSeats }: SeatLegendProps) {
    return (
        <div
            className={`flex flex-${orientation} w-full flex-wrap justify-center gap-6`}
        >
            <div className="flex justify-between gap-2">
                <div className="flex items-center gap-2">
                    <CircleOutlined
                        className="h-6 w-6"
                        sx={{
                            color: (theme) =>
                                theme.palette.mode === 'dark'
                                    ? '#ffffff'
                                    : 'primary.main',
                        }}
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                        Disponible(s)
                    </span>
                </div>
                <p className={'font-bold'}>{availableSeats}</p>
            </div>
            <div className="flex justify-between gap-2">
                <div className="flex items-center gap-2">
                    <CircleIcon
                        className="h-6 w-6"
                        color={'primary'}
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                        Seleccionado(s)
                    </span>
                </div>
                <p className={'font-bold'}>{selectedSeats}</p>
            </div>
            <div className="flex justify-between gap-2">
                <div className="flex items-center gap-2">
                    <img src="/img/color-palette.png" className="h-5 w-5" />
                    <span className="text-gray-700 dark:text-gray-300">
                        Vendido(s)
                    </span>
                </div>
                <p className={'font-bold'}>{soldSeats}</p>
            </div>
        </div>
    );
}
