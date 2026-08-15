import React from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    Typography,
    Box,
    Avatar,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    LinearProgress,
} from '@mui/material';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import type { SellerPerformance } from '@/types/dashboard';

export function SellersPerformance({ sellers }: { sellers: SellerPerformance[] }) {
    if (sellers.length === 0) {
        return (
            <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
                <CardHeader
                    title={
                        <Typography variant="subtitle1" fontWeight="bold">
                            Ranking de Vendedores
                        </Typography>
                    }
                />
                <CardContent sx={{ display: 'flex', height: 260, alignItems: 'center', justifyContent: 'center' }}>
                    <Typography color="text.secondary" variant="body2">
                        No hay datos de vendedores para este mes
                    </Typography>
                </CardContent>
            </Card>
        );
    }

    const maxRevenue = Math.max(...sellers.map((s) => s.revenue), 1);

    return (
        <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
            <CardHeader
                sx={{ borderBottom: 1, borderColor: 'divider', pb: 1.5 }}
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TrophyIcon sx={{ color: '#ffc107', fontSize: 20 }} />
                        <Typography variant="subtitle1" fontWeight="bold">
                            Ranking de Vendedores
                        </Typography>
                    </Box>
                }
            />
            <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <List disablePadding>
                    {sellers.slice(0, 5).map((seller, index) => {
                        const performance = (seller.revenue / maxRevenue) * 100;
                        const isTop3 = index < 3;
                        const medalColor = index === 0 ? '#ffc107' : index === 1 ? '#9e9e9e' : index === 2 ? '#cd7f32' : 'transparent';

                        return (
                            <ListItem
                                key={seller.id}
                                sx={{
                                    py: 1.5,
                                    px: 2.5,
                                    flexDirection: 'column',
                                    alignItems: 'stretch',
                                    borderBottom: index < sellers.slice(0, 5).length - 1 ? 1 : 0,
                                    borderColor: 'divider',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <Box
                                        sx={{
                                            width: 26,
                                            height: 26,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            mr: 1.5,
                                            borderRadius: '50%',
                                            bgcolor: isTop3 ? medalColor : 'action.selected',
                                            color: isTop3 ? 'white' : 'text.secondary',
                                            fontSize: '0.75rem',
                                            fontWeight: 'bold',
                                            flexShrink: 0,
                                        }}
                                    >
                                        {index + 1}
                                    </Box>

                                    <ListItemAvatar sx={{ minWidth: 'auto', mr: 1.5 }}>
                                        <Avatar
                                            sx={{
                                                bgcolor: 'rgba(0, 169, 157, 0.1)',
                                                color: '#00A99D',
                                                fontSize: '0.85rem',
                                                fontWeight: 'bold',
                                                width: 34,
                                                height: 34,
                                                border: 1,
                                                borderColor: 'rgba(0, 169, 157, 0.2)',
                                            }}
                                        >
                                            {seller.name.substring(0, 2).toUpperCase()}
                                        </Avatar>
                                    </ListItemAvatar>

                                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                        <Typography variant="body2" fontWeight="bold" noWrap>
                                            {seller.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {seller.reservationsCount} reservas · {seller.seatsSold} asientos
                                        </Typography>
                                    </Box>

                                    <Box sx={{ textAlign: 'right', ml: 1 }}>
                                        <Typography variant="body2" fontWeight="bold" color="primary.main">
                                            S/ {seller.revenue.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                        </Typography>
                                    </Box>
                                </Box>

                                <Box sx={{ width: '100%', pl: 5 }}>
                                    <LinearProgress
                                        variant="determinate"
                                        value={performance}
                                        sx={{
                                            height: 4,
                                            borderRadius: 2,
                                            bgcolor: 'action.selected',
                                            '& .MuiLinearProgress-bar': {
                                                borderRadius: 2,
                                                bgcolor: isTop3 ? medalColor : '#00A99D',
                                            },
                                        }}
                                    />
                                </Box>
                            </ListItem>
                        );
                    })}
                </List>
            </CardContent>
        </Card>
    );
}
