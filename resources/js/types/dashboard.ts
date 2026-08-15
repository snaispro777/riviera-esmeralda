import { LucideIcon } from 'lucide-react';

export interface TourSummary {
    id: number;
    date: string;
    departureTime: string;
    duration: string | null;
    capacity: number;
    reservedSeatsCount: number;
    totalAmount: number;
    reservationsCount: number;
}

export interface MetricData {
    totalRevenue: number;
    companyRetention?: number;
    sellerEarnings?: number;
    totalReservedSeats: number;
    totalCapacity: number;
    occupancyRate: number;
    monthRevenue?: number;
    monthCompanyRetention?: number;
    monthToursCount?: number;
    revenueDiff?: number;
}

export interface MonthSummary {
    totalRevenue: number;
    toursCount: number;
    totalReservedSeats: number;
    averageOccupancy: number;
}

export interface SellerPerformance {
    id: number;
    name: string;
    revenue: number;
    seatsSold: number;
    reservationsCount: number;
}

export interface DailyPerformance {
    date: string;
    name: string;
    income: number;
    occupancy: number;
}

export interface DashboardProps {
    todayTours: TourSummary[];
    todayMetrics: MetricData;
    monthMetrics: MonthSummary;
    sellersPerformance: SellerPerformance[];
    last7DaysPerformance?: DailyPerformance[];
    serverDate: string;
    auth: {
        user: {
            name: string;
        };
    };
}
