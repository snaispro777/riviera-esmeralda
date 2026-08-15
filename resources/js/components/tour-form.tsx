import {
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
} from '@mui/material';
import { TimePicker } from '@mui/x-date-pickers';
import React, { useState } from 'react';
import type { Employee } from '@/types';

interface TourFormData {
    guia: string;
    chofer: string;
    horaSalida: string;
}

interface TourFormProps {
    choferes: Employee[];
    guias: Employee[];
    onSubmit?: (data: TourFormData) => void;
}

export default function TourForm({ choferes, guias, onSubmit }: TourFormProps) {
    const [formData, setFormData] = useState<TourFormData>({
        guia: '',
        chofer: '',
        horaSalida: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.guia && formData.chofer && formData.horaSalida) {
            onSubmit?.(formData);
            console.log('Formulario enviado:', formData);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className={'grid grid-cols-2 gap-3'}>
                <FormControl className="space-y-2">
                    <InputLabel id="chofer-label">Chofer</InputLabel>
                    <Select
                        labelId={'chofer-label'}
                        id="chofer"
                        label={'Chofer'}
                        className={'w-full'}
                    >
                        {choferes.map((chofer) => (
                            <MenuItem key={chofer.id} value={chofer.id}>
                                {chofer.firstName}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl className="space-y-2">
                    <InputLabel id="guia-label">Guía</InputLabel>
                    <Select
                        labelId={'guia-label'}
                        label="Seleccionar Guía"
                        className={'w-full'}
                    >
                        {guias.map((guia) => (
                            <MenuItem key={guia.id} value={guia.id}>
                                {guia.firstName}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <FormControl className={'col-span-2'}>
                    <TimePicker className={'w-full'} label={'Hora de Salida'}/>
                </FormControl>
            </div>
            <Button type="submit" className="w-full" variant={'contained'}>
                Confirmar Tour
            </Button>
        </form>
    );
}
