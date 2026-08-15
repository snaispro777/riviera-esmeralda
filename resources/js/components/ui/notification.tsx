import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Notification } from '@/types/ui';

interface NotificationItem extends Notification {
    id: string;
}

export type CrudAction = 'create' | 'update' | 'delete' | 'save';

interface NotificationContextType {
    notify: ({ message, type, duration }: Notification) => void;
    notifySuccess: (message?: string) => void;
    notifyError: (message?: string) => void;
    notifyWarning: (message?: string) => void;
    notifyInfo: (message?: string) => void;
    notifyCrud: (action: CrudAction, entityName?: string) => void;
    notifyCreateSuccess: (entityName?: string) => void;
    notifyUpdateSuccess: (entityName?: string) => void;
    notifyDeleteSuccess: (entityName?: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function useNotification() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within NotificationProvider');
    }
    return context;
}

const notificationConfig = {
    success: {
        bgColor: 'bg-white/95 dark:bg-slate-900/95',
        borderColor: 'border-emerald-500/30 dark:border-emerald-500/40',
        textColor: 'text-slate-800 dark:text-slate-100',
        badgeBg: 'bg-emerald-500 text-white',
        icon: Check,
        label: 'Éxito',
    },
    error: {
        bgColor: 'bg-white/95 dark:bg-slate-900/95',
        borderColor: 'border-rose-500/30 dark:border-rose-500/40',
        textColor: 'text-slate-800 dark:text-slate-100',
        badgeBg: 'bg-rose-500 text-white',
        icon: AlertCircle,
        label: 'No permitido',
    },
    warning: {
        bgColor: 'bg-white/95 dark:bg-slate-900/95',
        borderColor: 'border-amber-500/30 dark:border-amber-500/40',
        textColor: 'text-slate-800 dark:text-slate-100',
        badgeBg: 'bg-amber-500 text-white',
        icon: AlertTriangle,
        label: 'Advertencia',
    },
    info: {
        bgColor: 'bg-white/95 dark:bg-slate-900/95',
        borderColor: 'border-sky-500/30 dark:border-sky-500/40',
        textColor: 'text-slate-800 dark:text-slate-100',
        badgeBg: 'bg-sky-500 text-white',
        icon: Info,
        label: 'Información',
    },
};

function NotificationItemComponent({
    notification,
    onClose,
}: {
    notification: NotificationItem;
    onClose: (id: string) => void;
}) {
    const config = notificationConfig[notification.type];
    const Icon = config.icon;

    React.useEffect(() => {
        const duration = notification.duration || 5000;
        const timer = setTimeout(() => {
            onClose(notification.id);
        }, duration);

        return () => clearTimeout(timer);
    }, [notification.id, notification.duration, onClose]);

    return (
        <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`w-full max-w-sm sm:max-w-md flex items-start gap-3 p-3.5 rounded-xl border shadow-xl backdrop-blur-md ${config.bgColor} ${config.borderColor}`}
        >
            <div className={`w-8 h-8 rounded-lg ${config.badgeBg} flex items-center justify-center shrink-0 shadow-sm mt-0.5`}>
                <Icon className="w-4 h-4 text-white stroke-[2.5]" />
            </div>
            <div className="flex flex-col gap-0.5 flex-1 pr-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500`}>
                    {config.label}
                </span>
                <span className={`text-xs font-semibold leading-relaxed ${config.textColor}`}>
                    {notification.message}
                </span>
            </div>
            <button
                type="button"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onClose(notification.id);
                }}
                className="ml-auto shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
                <X className="w-3.5 h-3.5" />
            </button>
        </motion.div>
    );
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);

    const notify = useCallback(
        ({ message, type, duration }: Notification) => {
            const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
            setNotifications((prev) => [
                ...prev,
                { id, type, message, duration: duration ?? 5000 },
            ]);
        },
        [],
    );

    const notifySuccess = useCallback((message = 'Operación realizada exitosamente.') => {
        notify({ type: 'success', message });
    }, [notify]);

    const notifyError = useCallback((message = 'Ocurrió un error al procesar la solicitud. Por favor intente nuevamente.') => {
        notify({ type: 'error', message });
    }, [notify]);

    const notifyWarning = useCallback((message = 'Atención: Por favor revise la información ingresada.') => {
        notify({ type: 'warning', message });
    }, [notify]);

    const notifyInfo = useCallback((message = 'Información del sistema.') => {
        notify({ type: 'info', message });
    }, [notify]);

    const notifyCrud = useCallback((action: CrudAction, entityName?: string) => {
        const entity = entityName ? entityName.trim() : 'Registro';
        switch (action) {
            case 'create':
            case 'save':
                notify({ type: 'success', message: `${entity} guardado exitosamente.` });
                break;
            case 'update':
                notify({ type: 'success', message: `${entity} actualizado exitosamente.` });
                break;
            case 'delete':
                notify({ type: 'success', message: `${entity} eliminado exitosamente.` });
                break;
        }
    }, [notify]);

    const notifyCreateSuccess = useCallback((entityName?: string) => {
        notifyCrud('create', entityName);
    }, [notifyCrud]);

    const notifyUpdateSuccess = useCallback((entityName?: string) => {
        notifyCrud('update', entityName);
    }, [notifyCrud]);

    const notifyDeleteSuccess = useCallback((entityName?: string) => {
        notifyCrud('delete', entityName);
    }, [notifyCrud]);

    const closeNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((notif) => notif.id !== id));
    }, []);

    return (
        <NotificationContext.Provider
            value={{
                notify,
                notifySuccess,
                notifyError,
                notifyWarning,
                notifyInfo,
                notifyCrud,
                notifyCreateSuccess,
                notifyUpdateSuccess,
                notifyDeleteSuccess,
            }}
        >
            {children}
            <div className="fixed top-4 right-4 z-50 space-y-2.5 pointer-events-none max-w-full">
                <AnimatePresence mode="popLayout">
                    {notifications.map((notification) => (
                        <div key={notification.id} className="pointer-events-auto flex justify-end">
                            <NotificationItemComponent
                                notification={notification}
                                onClose={closeNotification}
                            />
                        </div>
                    ))}
                </AnimatePresence>
            </div>
        </NotificationContext.Provider>
    );
}
