import React from 'react';
import { useTheme } from '@mui/material/styles';
import type { SeatStatus } from '@/types';

interface SeatIconProps {
    className?: string;
    size?: number;
    status?: SeatStatus;
    color?: string;
    label?: string | number;
    number?: string | number;
    orientation?: 'horizontal' | 'vertical';
}

const getContrastColor = (hexColor?: string): string => {
    if (!hexColor) {
        return '#FFFFFF';
    }

    const cleanHex = hexColor.replace('#', '');

    if (cleanHex.length !== 6) {
        return '#FFFFFF';
    }

    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);

    const yiq = (r * 299 + g * 587 + b * 114) / 1000;

    return yiq >= 128 ? '#111827' : '#FFFFFF';
};

const SeatIcon = React.forwardRef<HTMLButtonElement, SeatIconProps>(
    ({ size = 2.7, status = 'AVAILABLE', color, label, number }, ref) => {
        const displayLabel = label || number;
        const theme = useTheme();

        const primaryColor = theme.palette.primary.main;
        const isDarkMode = theme.palette.mode === 'dark';

        const reservedColor = color || primaryColor;

        const fillColor =
            status === 'RESERVED'
                ? reservedColor
                : status === 'SELECTED'
                  ? primaryColor
                  : isDarkMode
                    ? '#111827'
                    : '#FFFFFF';

        const strokeColor = isDarkMode ? "#FFFFFF" : status === 'RESERVED' || status === 'SELECTED'? '#ffffff': primaryColor

        const textColor =
            status === 'RESERVED'
                ? getContrastColor(reservedColor)
                : status === 'SELECTED'
                  ? '#FFFFFF'
                  : primaryColor;

        return (
            <div
                className={`relative flex items-center justify-center rounded-2xl p-1 transition-all duration-200 ease-out hover:-translate-y-1 hover:scale-105`}
            >
                <svg
                    ref={ref as any}
                    style={{
                        width: `${size}rem`,
                        height: `${size}rem`,
                    }}
                    viewBox="0 0 33 32"
                    fill="none"
                >
                    <g clipPath="url(#seatClip)">
                        <path
                            d="M28.2998 11.1004H28.4998V5.20039C28.4998 2.80039 26.5998 0.900391 24.1998 0.900391H7.7998C5.3998 0.900391 3.4998 2.80039 3.4998 5.20039V11.1004C1.9998 11.2004 0.799805 12.4004 0.799805 13.9004V26.8004C0.799805 29.2004 2.6998 31.1004 5.0998 31.1004H26.7998C29.1998 31.1004 31.0998 29.2004 31.0998 26.8004V14.0004C31.1998 12.4004 29.8998 11.1004 28.2998 11.1004Z"
                            fill={fillColor}
                        />

                        <path
                            d="M3.50039 11.1008V4.80078C3.50039 2.60078 5.30039 0.800781 7.50039 0.800781H24.5004C26.7004 0.800781 28.5004 2.60078 28.5004 4.80078V11.1008M28.3004 11.1008H27.4004C26.6004 11.1008 26.0004 11.8008 26.0004 12.5008V21.2008C26.0004 23.6008 24.1004 25.5008 21.7004 25.5008H10.4004C8.00039 25.5008 6.10039 23.6008 6.10039 21.2008V12.5008C6.10039 11.7008 5.50039 11.1008 4.70039 11.1008H3.70039C2.10039 11.1008 0.900391 12.4008 0.900391 13.9008V27.1008C0.900391 29.3008 2.70039 31.1008 4.90039 31.1008H27.2004C29.4004 31.1008 31.2004 29.3008 31.2004 27.1008V14.0008C31.2004 12.4008 29.9004 11.1008 28.3004 11.1008Z"
                            stroke={strokeColor}
                            strokeWidth="1.1"
                        />
                    </g>

                    <text
                        x="16.5"
                        y="50%"
                        textAnchor="middle"
                        fontWeight="900"
                        fontSize="0.62em"
                        dy="0.32em"
                        fill={textColor}
                        style={{ letterSpacing: '0.03em' }}
                    >
                        {displayLabel   }
                    </text>

                    <defs>
                        <clipPath id="seatClip">
                            <rect width="32" height="32" fill="white" />
                        </clipPath>
                    </defs>
                </svg>
            </div>
        );
    },
);

SeatIcon.displayName = 'SeatIcon';

export default SeatIcon;
