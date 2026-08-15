import {
    Card,
    CardContent,
    CardHeader,
    Typography,
    Box,
    Link as MuiLink,
    IconButton,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Divider,
} from '@mui/material';
import type { TourSummary } from '@/types/dashboard';
import { Link } from '@inertiajs/react';
import { ChevronRight } from '@mui/icons-material';
import dayjs from 'dayjs';

export function UpcomingDepartures({ tours }: { tours: TourSummary[] }) {
    return (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardHeader
                title={
                    <Typography variant="subtitle1" fontWeight="bold">
                        Próximas Salidas
                    </Typography>
                }
                action={
                    <MuiLink
                        component={Link as any}
                        href="/tours"
                        sx={{
                            fontSize: '0.75rem',
                            fontWeight: 'medium',
                            color: '#00A99D',
                            textDecoration: 'none',
                            '&:hover': { textDecoration: 'underline' },
                            mr: 1,
                            mt: 1,
                            display: 'block',
                        }}
                    >
                        Ver todas
                    </MuiLink>
                }
            />
            <CardContent sx={{ pt: 0 }}>
                {tours.length === 0 ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            No hay salidas programadas para los próximos días
                        </Typography>
                    </Box>
                ) : (
                    <List disablePadding>
                        {tours.map((tour, index) => (
                            <Box key={tour.id}>
                                <ListItem
                                    disableGutters
                                    secondaryAction={
                                        <IconButton
                                            component={Link as any}
                                            href={`/tours/${tour.id}/edit`}
                                            size="small"
                                            sx={{ color: 'text.disabled' }}
                                        >
                                            <ChevronRight fontSize="small" />
                                        </IconButton>
                                    }
                                >
                                    <ListItemAvatar>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: 44,
                                                height: 44,
                                                borderRadius: 2,
                                                bgcolor: 'rgba(0, 169, 157, 0.05)',
                                                color: '#00A99D',
                                            }}
                                        >
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    fontSize: '0.6rem',
                                                    textTransform: 'uppercase',
                                                    lineHeight: 1,
                                                }}
                                            >
                                                {dayjs(tour.date).format('MMM')}
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
                                                {dayjs(tour.date).format('DD')}
                                            </Typography>
                                        </Box>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={
                                            <Typography variant="body2" fontWeight="medium">
                                                Salida {tour.departureTime}
                                            </Typography>
                                        }
                                        secondary={`${tour.reservedSeatsCount} reservados • S/ ${tour.totalAmount.toLocaleString()}`}
                                        secondaryTypographyProps={{ variant: 'caption' }}
                                    />
                                </ListItem>
                                {index < tours.length - 1 && <Divider component="li" />}
                            </Box>
                        ))}
                    </List>
                )}
            </CardContent>
        </Card>
    );
}
