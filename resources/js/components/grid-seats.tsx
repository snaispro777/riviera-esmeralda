import { Divider, Typography } from '@mui/material';
import { Person } from '@mui/icons-material';
import SeatIcon from '@/components/seat-icon';
import type {
    Dispatch,
    ForwardRefExoticComponent,
    RefAttributes,
    SetStateAction,
} from 'react';
import React, { forwardRef } from 'react';
import type { Floor, ReservedSeat, Seat as SelectedSeats } from '@/types';
import { useTheme } from '@mui/material/styles';

interface GridSeatsProps {
    selectedSeats?: SelectedSeats[];
    setSelectedSeats?: Dispatch<SetStateAction<ReservedSeat>>;
    showFloorDivider?: boolean;
    spaceBetweenSides: string;
    spaceBetweenColumns: string;
    seatSizeClass: string;
    floor: Floor;
    floorNumber: number;
    orientation?: 'horizontal' | 'vertical';
    showSteeringWheel?: boolean;
    showPersonIcon?: boolean;
    reservedSeats?: ReservedSeat[];
}

const GridSeatsComponent = forwardRef<HTMLDivElement, GridSeatsProps>(
    function GridSeats(
        {
            spaceBetweenSides,
            seatSizeClass,
            floor,
            orientation = 'horizontal',
            showSteeringWheel = true,
            showPersonIcon = true,
        },
        ref,
    ) {
        const primaryColor = useTheme().palette.primary.main;

        const isVertical = orientation === 'vertical';

        return (
            <div
                ref={ref}
                className={`main-gap mx-auto flex w-fit flex-col rounded-4xl border-3 px-20 py-5 ${isVertical ? 'flex-col' : 'flex-row'}`}
            >
                <div
                    className={`flex items-center justify-center gap-20 ${
                        isVertical ? 'flex-row-reverse' : 'flex-col'
                    }`}
                >
                    {showPersonIcon && (
                        <Typography
                            className={
                                'flex flex-col text-gray-500 dark:text-gray-100'
                            }
                            variant={'h6'}
                        >
                            <div className={'xl:hidden'}>
                                <Person
                                    fontSize={'medium'}
                                    fontVariant={'oyt'}
                                />
                            </div>
                            <div className={'hidden xl:block'}>
                                <Person
                                    fontSize={'large'}
                                    fontVariant={'oyt'}
                                />
                            </div>
                        </Typography>
                    )}
                    {showSteeringWheel && (
                        <div>
                            <img
                                className={`w-5 xl:w-8 ${isVertical ? 'rotate-90' : ''}`}
                                src={'/img/timon.png'}
                                alt={'timon'}
                            />
                        </div>
                    )}
                </div>
                <Divider
                    orientation={isVertical ? 'horizontal' : 'vertical'}
                    flexItem
                ></Divider>
                <div
                    className={`flex w-fit gap-${spaceBetweenSides} ${isVertical ? `flex-row` : 'flex-col'}`}
                >
                    <div
                        className={`flex w-fit -space-x-6 ${isVertical ? 'flex-row' : 'flex-col-reverse'}`}
                    >
                        {Object.values(
                            isVertical ? floor.leftSide : floor.rightSide,
                        ).map((seatsColumn, index) => {
                            return (
                                <div
                                    key={index}
                                    className={`flex gap-3 ${isVertical ? 'flex-col' : 'flex-row'}`}
                                >
                                    {seatsColumn.map((seatNumber: number) => {
                                        return (
                                            <SeatIcon
                                                color={primaryColor}
                                                key={seatNumber}
                                                number={seatNumber}
                                                orientation={orientation}
                                                className={`${seatSizeClass} `}
                                            />
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </div>
                    <div
                        className={`flex w-fit -space-x-6 ${isVertical ? 'flex-row' : 'flex-col-reverse'}`}
                    >
                        {Object.values(
                            isVertical ? floor.rightSide : floor.leftSide,
                        ).map((seatsColumn, index) => {
                            return (
                                <div
                                    key={index}
                                    className={`flex gap-3 ${isVertical ? 'flex-col' : 'flex-row'}`}
                                >
                                    {' '}
                                    {seatsColumn.map((seatNumber: number) => {
                                        return (
                                            <SeatIcon
                                                key={seatNumber}
                                                number={seatNumber}
                                                orientation={orientation}
                                                className={`${seatSizeClass} `}
                                                color={primaryColor}
                                            />
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    },
);

GridSeatsComponent.displayName = 'GridSeats';
export default GridSeatsComponent as ForwardRefExoticComponent<
    GridSeatsProps & RefAttributes<HTMLDivElement>
>;
