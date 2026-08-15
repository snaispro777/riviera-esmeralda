import React, { useState } from 'react';
import { Card, CardContent, CardHeader, Typography, Box, Tabs, Tab } from '@mui/material';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
} from 'recharts';

import type { DailyPerformance } from '@/types/dashboard';

interface PerformanceChartProps {
    data?: DailyPerformance[];
}

export function PerformanceChart({ data = [] }: PerformanceChartProps) {
    const [mode, setMode] = useState<'income' | 'occupancy'>('income');
    const chartData = data;

    return (
        <Card variant="outlined" sx={{ borderRadius: 2, height: '100%' }}>
            <CardHeader
                sx={{
                    pb: 1,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    borderBottom: 1,
                    borderColor: 'divider',
                }}
                title={
                    <Typography variant="subtitle1" fontWeight="bold">
                        Rendimiento de los últimos 7 días
                    </Typography>
                }
                action={
                    <Tabs
                        value={mode}
                        onChange={(_, val) => setMode(val)}
                        sx={{
                            minHeight: 36,
                            '& .MuiTab-root': {
                                minHeight: 36,
                                textTransform: 'none',
                                fontWeight: 'medium',
                                fontSize: '0.875rem',
                                py: 0.5,
                            },
                        }}
                    >
                        <Tab label="Ingresos" value="income" />
                        <Tab label="Ocupación" value="occupancy" />
                    </Tabs>
                }
            />

            <CardContent sx={{ pt: 3 }}>
                <Box sx={{ width: '100%', height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        {mode === 'income' ? (
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00A99D" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#00A99D" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                    tickFormatter={(val) => `S/ ${val}`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                    }}
                                    formatter={(val: any) => [`S/ ${val}`, 'Ingresos']}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    stroke="#00A99D"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorIncome)"
                                />
                            </AreaChart>
                        ) : (
                            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                    tickFormatter={(val) => `${val}%`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                    }}
                                    formatter={(val: any) => [`${val}%`, 'Ocupación']}
                                />
                                <Bar dataKey="occupancy" fill="#00A99D" radius={[4, 4, 0, 0]} barSize={26} />
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </Box>
            </CardContent>
        </Card>
    );
}
