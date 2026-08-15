
export type Employee = {
    id?: number;
    firstName: string;
    lastName: string;
    dni: string;
    cellphone: string;
    email: string;
    employeeTypeId?: string;
    companyRetention?: number;
};

export type Tour = {
    id: number;
    date: string;
    duration: string;
    departureTime: string;
    arrivalTime: string;
    driver: Employee;
    guider: Employee;
    reservations: Reservation[];
};

export type Customer = {
    id?: number;
    firstName: string;
    lastName: string;
    dni: string;
    cellphone: string;
};


export type Reservation = {
    id?: number;
    customerFirstName?: string;
    customerLastName?: string;
    customerDni?: string;
    customerPhone?: string;
    customer_first_name?: string;
    customer_last_name?: string;
    customer_dni?: string;
    customer_phone?: string;
    customer?: {
        firstName?: string;
        lastName?: string;
        dni?: string;
        cellphone?: string;
    };
    tour: Tour;
    seller: Employee;
    seller_id?: number;
    tour_id?: number;
    description?: string;
    reservedSeats: ReservedSeat[];
    reservationItems: ReservationItem[];
    colorGroup: string;
    color_group?: string;
    totalSellingPrice?: number;
    total_selling_price?: number;
    electronicTicket?: ElectronicTicket;
};

export type ElectronicTicket = {
    id: number;
    reservationId: number;
    series: string;
    number: string;
    totalAmount: number;
    issuedAt: string;
    status: string;
    customerName?: string;
    customerDni?: string;
    customerPhone?: string;
    sellerName?: string;
    tourDate?: string;
    reservation?: Reservation;
};

export interface ReservedSeat  {
    id?: number;
    reservationId: number;
    seatNumber: number;
    floorNumber: number;
}

export type EmployeeType = {
    id: number;
    name: string;
};
export type ReservationItem = {
    id?: number;
    reservationId?: number;
    quantity: number;
    price: number;
    subtotal: number;
};

export type CompanySetting = {
    id?: number;
    name: string;
    businessName: string;
    ruc: string;
    ownerName: string;
    businessType: string;
    address: string;
    phone: string;
    secondaryPhone?: string;
    email?: string;
    receiptPolicies?: string;
};

