import React from 'react';
import { Link } from '@inertiajs/react';
import { Box, Button, Typography, Paper, Stack } from '@mui/material';
import {
    Add as AddIcon,
    PlayArrow as PlayIcon,
    Assessment as ReportIcon,
    CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import Typewriter from 'typewriter-effect';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

dayjs.locale('es');

interface DashboardHeaderProps {
    userName: string;
    todayToursCount: number;
}

export function DashboardHeader({ userName, todayToursCount }: DashboardHeaderProps) {
    const hour = dayjs().hour();
    let greeting = 'Buenos días';
    if (hour >= 12 && hour < 19) {
        greeting = 'Buenas tardes';
    } else if (hour >= 19 || hour < 5) {
        greeting = 'Buenas noches';
    }   

    const formattedDate = dayjs().format('dddd, D [de] MMMM [de] YYYY');

    return (
        <Paper
            variant="outlined"
            sx={{
                p: { xs: 2.5, sm: 3 },
                borderRadius: 1.5,
                bgcolor: 'background.paper',
                borderColor: 'divider',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                alignItems: { xs: 'flex-start', md: 'center' },
                justifyContent: 'space-between',
                gap: 2,
            }}
        >
            {/* Título y Subtítulo Minimalista */}
            <Box>
                <Typography
                    variant="h4"
                    component="h1"
                    sx={{
                        fontWeight: 800,
                        color: 'text.primary',
                        fontSize: { xs: '1.5rem', sm: '1.9rem' },
                        letterSpacing: '-0.5px',
                        lineHeight: 1.25,
                        minHeight: { xs: '2.25rem', sm: '2.5rem' },
                        display: 'flex',
                        alignItems: 'center',
                        '& .Typewriter__cursor': {
                            color: 'primary.main',
                            fontWeight: 400,
                            ml: 0.5,
                        },
                    }}
                >
                    <Typewriter
                        onInit={(typewriter) => {
                            typewriter
                                .typeString(`<span style="color: #0097A7; font-weight: 600;">${greeting},</span> ${userName}`)
                                .pauseFor(2500)
                                .deleteAll()
                                .pauseFor(300)
                                .typeString(`<span style="color: #0097A7; font-weight: 600;">¿Cómo te encuentras hoy,</span> ${userName}?`)
                                .pauseFor(2500)
                                .deleteAll()
                                .pauseFor(300)
                                .typeString(`<span style="color: #0097A7; font-weight: 600;">Panel de Control,</span> Riviera Esmeralda`)
                                .pauseFor(2500)
                                .deleteAll()
                                .pauseFor(300)
                                .start();
                        }}
                        options={{
                            delay: 50,
                            deleteSpeed: 30,
                            autoStart: true,
                            loop: true,
                            cursor: '|',
                        }}
                    />
                </Typography>

                <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    flexWrap="wrap"
                    sx={{ mt: 1, color: 'text.secondary' }}
                >
                    <CalendarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography
                        variant="body2"
                        sx={{
                            textTransform: 'capitalize',
                            fontWeight: 500,
                            fontSize: '0.875rem',
                        }}
                    >
                        {formattedDate}
                    </Typography>

                    <Typography variant="body2" sx={{ color: 'text.disabled', mx: 0.5 }}>
                        •
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 600,
                            color: todayToursCount > 0 ? 'success.main' : 'text.secondary',
                            fontSize: '0.875rem',
                        }}
                    >
                        {todayToursCount === 0
                            ? 'Sin salidas programadas hoy'
                            : `${todayToursCount} ${todayToursCount === 1 ? 'salida programada hoy' : 'salidas programadas hoy'}`}
                    </Typography>
                </Stack>
            </Box>

            {/* Acciones principales limpios en color="primary" */}
            <Stack direction="row" spacing={1.5} alignItems="center"  sx={{ width: { xs: '100%', md: 'auto' } }}>
                <Button
                    component={Link as any}
                    href="/reports"
                    variant="outlined"
                    color="primary"
                    startIcon={<ReportIcon />}
                    sx={{
                        borderRadius: 2,
                        px: 2.2,
                        py: 0.9,
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        textTransform: 'none',
                    }}
                >
                    Ver Reportes
                </Button>

                <Button
                    component={Link as any}
                    href="/tours"
                    variant="contained"
                    color="primary"
                    startIcon={todayToursCount > 0 ? <PlayIcon /> : <AddIcon />}
                    disableElevation
                    sx={{
                        borderRadius: 2,
                        px: 2.5,
                        py: 0.9,
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        textTransform: 'none',
                    }}
                >
                    {todayToursCount > 0 ? 'Gestionar Salidas' : 'Crear Salida'}
                </Button>
            </Stack>
        </Paper>
    );
}




