import { Modal } from '@mui/material';
import Box from '@mui/material/Box';
import React, { PropsWithChildren } from 'react';

interface CustomModalProps {
    open: boolean;
    width?: string;
    handleClose: () => void;
}

export default function CustomModal({
                                        children,
                                        open,
                                        width,
                                        handleClose,
                                    }: PropsWithChildren<CustomModalProps>) {


    return (
        <Modal
            open={open}
            onClose={handleClose}
            className="flex items-center justify-center"
        >
            <Box
                style={{ width}}
                // CORRECCIÓN: Se añade max-h y overflow-y-auto para permitir el scroll interno dinámico
                className=" absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-900 shadow-2xl max-h-[95vh] overflow-y-auto p-6"
            >
                {children}
            </Box>
        </Modal>
    );
}
