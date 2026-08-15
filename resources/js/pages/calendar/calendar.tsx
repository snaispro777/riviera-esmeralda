import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Tour } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    IconButton,
    Grid,
    Tooltip,
    Paper,
    Badge,
    alpha,
    useTheme
} from '@mui/material';
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    BusFront,
    Users
} from 'lucide-react';
import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import isBetween from 'dayjs/plugin/isBetween';
import { formatearHoraA12 } from '@/lib/utils';

import { calendar } from '@/routes';

dayjs.extend(isBetween);
dayjs.locale('es');

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Calendario',
        href: calendar(),
    },
];

interface Props {
    tours: Tour[];
    holidays: Record<string, string>;
}

export default function CalendarPage({ tours, holidays }: Props) {
    const theme = useTheme();
    const [currentDate, setCurrentDate] = useState(dayjs());

    const daysInMonth = currentDate.daysInMonth();
    const firstDayOfMonth = currentDate.startOf('month').day();
    const lastDayOfMonth = currentDate.endOf('month').day();

    // Días del mes anterior para rellenar el principio
    const prevMonthLastDay = currentDate.subtract(1, 'month').daysInMonth();
    const prevMonthDays = Array.from({ length: firstDayOfMonth }, (_, i) => {
        const day = prevMonthLastDay - firstDayOfMonth + i + 1;

        return {
            day,
            date: currentDate.subtract(1, 'month').date(day),
            isCurrentMonth: false
        };
    });

    // Días del mes actual
    const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;

        return {
            day,
            date: currentDate.date(day),
            isCurrentMonth: true
        };
    });

    // Días del mes siguiente para rellenar el final (hasta completar 6 semanas usualmente)
    const nextMonthDays = Array.from({ length: (6 - lastDayOfMonth) % 7 }, (_, i) => {
        const day = i + 1;

        return {
            day,
            date: currentDate.add(1, 'month').date(day),
            isCurrentMonth: false
        };
    });

    const allDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];

    const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    const toursByDate = useMemo(() => {
        const map: Record<string, Tour[]> = {};
        tours.forEach(tour => {
            const dateStr = dayjs(tour.date).format('YYYY-MM-DD');

            if (!map[dateStr]) {
                map[dateStr] = [];
            }

            map[dateStr].push(tour);
        });

        return map;
    }, [tours]);

    const handlePrevMonth = () => setCurrentDate(currentDate.subtract(1, 'month'));
    const handleNextMonth = () => setCurrentDate(currentDate.add(1, 'month'));
    const handleToday = () => setCurrentDate(dayjs());

    const handleTourClick = (tourId: number) => {
        router.visit(`/tours/${tourId}/edit`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Calendario de Tours" />

            <Box sx={{ p: 3 }}>
                <Card elevation={0} sx={{ borderRadius: 2, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden' }}>
                    <Box sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: `1px solid ${theme.palette.divider}`,
                        bgcolor: alpha(theme.palette.primary.main, 0.03)
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h5" fontWeight="bold" sx={{ textTransform: 'capitalize' }}>
                                {currentDate.format('MMMM YYYY')}
                            </Typography>
                            <Box sx={{ display: 'flex' }}>
                                <Tooltip title="Mes anterior">
                                    <IconButton onClick={handlePrevMonth} size="small">
                                        <ChevronLeft size={20} />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Mes siguiente">
                                    <IconButton onClick={handleNextMonth} size="small">
                                        <ChevronRight size={20} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>

                        <Tooltip title="Ir a hoy">
                            <IconButton onClick={handleToday} color="primary" sx={{ border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}` }}>
                                <CalendarDays size={20} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    <CardContent sx={{ p: 0 }}>
                        <Grid container columns={7} sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                            {weekDays.map(day => (
                                <Grid key={day} size={1} sx={{
                                    p: 1.5,
                                    textAlign: 'center',
                                    borderRight: `1px solid ${theme.palette.divider}`,
                                    bgcolor: alpha(theme.palette.action.disabledBackground, 0.2),
                                    '&:last-of-type': { borderRight: 'none' }
                                }}>
                                    <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                                        {day}
                                    </Typography>
                                </Grid>
                            ))}
                        </Grid>

                        <Grid container columns={7}>
                            {allDays.map((item, index) => {
                                const dateStr = item.date.format('YYYY-MM-DD');
                                const dayTours = toursByDate[dateStr] || [];
                                const isToday = item.date.isSame(dayjs(), 'day');
                                const holidayName = holidays[dateStr];
                                const isHoliday = !!holidayName;

                                return (
                                    <Grid key={index} size={1} sx={{
                                        minHeight: 120,
                                        p: 0.5,
                                        borderRight: `1px solid ${theme.palette.divider}`,
                                        borderBottom: `1px solid ${theme.palette.divider}`,
                                        bgcolor: isHoliday
                                            ? alpha(theme.palette.error.main, 0.04)
                                            : (item.isCurrentMonth ? 'background.paper' : alpha(theme.palette.action.disabledBackground, 0.05)),
                                        position: 'relative',
                                        '&:nth-of-type(7n)': { borderRight: 'none' },
                                        transition: 'background-color 0.2s',
                                        '&:hover': {
                                            bgcolor: item.isCurrentMonth ? alpha(theme.palette.primary.main, 0.02) : undefined
                                        }
                                    }}>
                                        <Box sx={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            flexDirection: 'column',
                                            mb: 0.5,
                                            mx: 'auto',
                                            mt: 0.5,
                                        }}>
                                            <Box sx={{
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                height: 28,
                                                width: 28,
                                                borderRadius: '50%',
                                                bgcolor: isToday ? 'primary.main' : 'transparent',
                                                color: isToday
                                                    ? 'primary.contrastText'
                                                    : (isHoliday ? 'error.main' : (item.isCurrentMonth ? 'text.primary' : 'text.disabled')),
                                                fontSize: '0.875rem',
                                                fontWeight: (isToday || isHoliday) ? 'bold' : 'normal'
                                            }}>
                                                {item.day}
                                            </Box>
                                            {isHoliday && (
                                                <Tooltip title={holidayName}>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontSize: '0.6rem',
                                                            color: 'error.main',
                                                            textAlign: 'center',
                                                            fontWeight: 'medium',
                                                            lineHeight: 1,
                                                            mt: 0.25,
                                                            maxWidth: '100%',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap'
                                                        }}
                                                    >
                                                        {holidayName}
                                                    </Typography>
                                                </Tooltip>
                                            )}
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                                            {dayTours.map(tour => (
                                                <Paper
                                                    key={tour.id}
                                                    elevation={0}
                                                    onClick={() => handleTourClick(tour.id)}
                                                    sx={{
                                                        p: 0.5,
                                                        px: 1,
                                                        borderRadius: 1,
                                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            bgcolor: alpha(theme.palette.primary.main, 0.2),
                                                            transform: 'translateY(-1px)',
                                                            boxShadow: theme.shadows[1]
                                                        },
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'primary.dark', display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.7rem' }}>
                                                            <BusFront size={10} /> {formatearHoraA12(tour.departureTime)}
                                                        </Typography>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                                                            <Users size={10} color={theme.palette.text.secondary} />
                                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                                                                {tour.reservations?.length || 0}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </Paper>
                                            ))}
                                        </Box>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </CardContent>
                </Card>
            </Box>
        </AppLayout>
    );
}
