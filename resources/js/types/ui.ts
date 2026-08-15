import type { ReactNode } from 'react';
import type { BreadcrumbItem } from '@/types/navigation';
import type { Employee, Reservation } from '@/types/model';

export type AppLayoutProps = {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
};

export type AppVariant = 'header' | 'sidebar';

export type AuthLayoutProps = {
    children?: ReactNode;
    name?: string;
    title?: string;
    description?: string;
};


export type Notification = {
    type: "success" | "info" | "warning" | "error";
    message: string;
    duration?: number;
}
export type Floor = {
    leftSide : number[][];
    rightSide : number[][];
}

export type Pagination = {
    currentPage: number;
    perPage: number;
    total: number;
    lastPage: number;
    from: number;
    to: number;
};
export type TableHeading = {
    label: string;
    key: string;
    render?: (row: any) => React.ReactNode;
};
export type Seat= {
    seatNumber: number;
    status: SeatStatus;
    color?: string;
    seller?: Employee
    reservation?: Reservation,
    floorNumber: number
}
export type SeatStatus = 'AVAILABLE' | 'SELECTED' | 'RESERVED';
