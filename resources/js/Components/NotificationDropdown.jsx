import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, usePage } from '@inertiajs/react';
import FocusTrap from 'focus-trap-react';
import axios from 'axios';

export default function NotificationDropdown() {
    const { auth } = usePage().props;
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(auth.unreadNotificationsCount || 0);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const fetchNotifications = () => {
            axios.get(route('notifications.index'))
                .then(res => {
                    setNotifications(res.data.notifications);
                    setUnreadCount(res.data.unread_count);
                }).catch(() => {});
        };

        if (isOpen) {
            fetchNotifications();
        }

        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = async (id, e) => {
        e.preventDefault();
        await axios.post(route('notifications.read', id));
        setNotifications(notifications.map(n => n.id === id ? { ...n, read_at: new Date() } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
    };

    const markAllAsRead = async () => {
        await axios.post(route('notifications.read-all'));
        setNotifications(notifications.map(n => ({ ...n, read_at: new Date() })));
        setUnreadCount(0);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Notifications"
                aria-expanded={isOpen}
                aria-haspopup="true"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-surface-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger-500 px-1 text-[10px] font-bold leading-none text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-elevated border border-surface-200 overflow-hidden z-50 origin-top-right"
                    >
                        <FocusTrap focusTrapOptions={{
                            clickOutsideDeactivates: true,
                            escapeDeactivates: true,
                            onDeactivate: () => setIsOpen(false),
                            fallbackFocus: "#dropdown-title"
                        }}>
                            <div className="w-full text-left outline-none" tabIndex="-1">
                                <div className="p-4 border-b border-surface-200 flex items-center justify-between">
                                    <h3 id="dropdown-title" className="font-semibold text-slate-900" tabIndex="-1">Notifications</h3>
                                    {unreadCount > 0 && (
                                        <button onClick={markAllAsRead} className="text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors focus:outline-none focus-visible:underline">
                                            Tout marquer comme lu
                                        </button>
                                    )}
                                </div>

                                <div className="max-h-96 overflow-y-auto">
                                    {notifications.length > 0 ? (
                                        <div className="divide-y divide-surface-100">
                                            {notifications.map(notif => (
                                                <div key={notif.id} className={`p-4 transition-colors hover:bg-surface-50 group flex gap-3 ${!notif.read_at ? 'bg-primary-50/30' : ''}`}>
                                                    <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center">
                                                        <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                                        </svg>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <p className={`text-sm font-semibold truncate pr-2 ${!notif.read_at ? 'text-slate-900' : 'text-slate-600'}`}>
                                                                {notif.data.title}
                                                            </p>
                                                            {!notif.read_at && (
                                                                <button
                                                                    onClick={(e) => markAsRead(notif.id, e)}
                                                                    className="text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none rounded-full p-1"
                                                                    aria-label="Marquer comme lu"
                                                                >
                                                                    <div className="w-2 h-2 rounded-full bg-primary-600"></div>
                                                                </button>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-slate-500 line-clamp-2 mb-2">
                                                            {notif.data.message}
                                                        </p>
                                                        <div className="flex items-center gap-2">
                                                            {notif.data.url && (
                                                                <Link
                                                                    href={(() => {
                                                                        try {
                                                                            // Extract path from full URL to avoid mixed content issues with old notifications
                                                                            const url = new URL(notif.data.url, window.location.origin);
                                                                            return url.pathname;
                                                                        } catch {
                                                                            return notif.data.url;
                                                                        }
                                                                    })()}
                                                                    className="text-[11px] font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded-md hover:bg-primary-100 transition-colors"
                                                                    onClick={() => setIsOpen(false)}
                                                                >
                                                                    Voir les détails
                                                                </Link>
                                                            )}
                                                            <span className="text-[10px] text-slate-400 font-medium ml-auto">
                                                                {new Date(notif.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center flex flex-col items-center">
                                            <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center mb-3">
                                                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                            <p className="text-sm font-semibold text-slate-900 mb-1">Vous êtes à jour !</p>
                                            <p className="text-xs text-slate-500">Aucune nouvelle notification.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </FocusTrap>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
