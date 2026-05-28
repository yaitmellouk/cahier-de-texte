import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';
import SelectInput from '@/Components/SelectInput';

function OnlineIndicator({ user, size = 'md' }) {
    if (!user?.last_seen_at) return null;
    const lastSeen = new Date(user.last_seen_at);
    const diffMin = Math.floor((Date.now() - lastSeen.getTime()) / 60000);
    const isOnline = diffMin < 5;

    const sizeClasses = size === 'sm' ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5';

    return (
        <div className={`absolute -bottom-0.5 -right-0.5 ${sizeClasses} rounded-full border-2 border-white ${isOnline ? 'bg-success-500' : 'bg-slate-300'}`} />
    );
}

function LastSeenText({ user }) {
    if (!user?.last_seen_at) return <span className="text-xs text-slate-400">Hors ligne</span>;
    const lastSeen = new Date(user.last_seen_at);
    const diffMin = Math.floor((Date.now() - lastSeen.getTime()) / 60000);

    if (diffMin < 5) return <span className="text-xs text-success-600 font-medium">En ligne</span>;
    if (diffMin < 60) return <span className="text-xs text-slate-400">Vu il y a {diffMin} min</span>;

    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return <span className="text-xs text-slate-400">Vu il y a {diffHours}h</span>;

    return (
        <span className="text-xs text-slate-400">
            Vu le {lastSeen.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </span>
    );
}

export default function Inbox({ auth, conversations, allUsers }) {
    const [isNewModalOpen, setIsNewModalOpen] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        recipient_id: '',
        body: '',
    });

    const submitNewMessage = (e) => {
        e.preventDefault();
        post(route('messages.store'), {
            onSuccess: () => setIsNewModalOpen(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Boite de messagerie
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">Discutez avec les membres de l'etablissement</p>
                    </div>
                    <button
                        onClick={() => setIsNewModalOpen(true)}
                        className="btn-primary flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        Nouveau Message
                    </button>
                </div>
            }
        >
            <Head title="Messagerie" />

            <div className="py-8 max-w-5xl mx-auto">
                <div className="card overflow-hidden min-h-[500px]">
                    {conversations.length > 0 ? (
                        <div className="divide-y divide-surface-100">
                            {conversations.map((convo) => {
                                const otherUser = convo.users.find(u => u.id !== auth.user.id);
                                const latestMessage = convo.messages[0];

                                return (
                                    <Link
                                        key={convo.id}
                                        href={route('messages.show', convo.id)}
                                        className={`block p-5 sm:px-8 hover:bg-surface-50 transition-colors ${convo.unread_count > 0 ? 'bg-primary-50/20' : ''}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-lg border-2 border-white shadow-sm">
                                                    {otherUser ? otherUser.name.substring(0, 2).toUpperCase() : '?'}
                                                </div>
                                                <OnlineIndicator user={otherUser} />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-1">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <h3 className={`truncate ${convo.unread_count > 0 ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                                                            {otherUser ? otherUser.name : 'Utilisateur inconnu'}
                                                        </h3>
                                                        <LastSeenText user={otherUser} />
                                                    </div>
                                                    {latestMessage && (
                                                        <span className="text-xs font-medium text-slate-400 whitespace-nowrap ml-4">
                                                            {new Date(latestMessage.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between gap-4">
                                                    <p className={`text-sm truncate ${convo.unread_count > 0 ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>
                                                        {latestMessage
                                                            ? (latestMessage.sender_id === auth.user.id ? 'Vous: ' : '')
                                                              + (latestMessage.audio_url ? '🎵 Message vocal' : latestMessage.body || '')
                                                            : 'Nouvelle conversation'
                                                        }
                                                    </p>
                                                    {convo.unread_count > 0 && (
                                                        <span className="badge-primary min-w-[20px] text-center">
                                                            {convo.unread_count}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8">
                            <div className="w-20 h-20 bg-surface-50 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Aucun message</h3>
                            <p className="text-slate-500 mb-6 max-w-sm">Vous n'avez pas encore de conversation. Cliquez sur "Nouveau Message" pour demarrer une discussion.</p>
                            <button onClick={() => setIsNewModalOpen(true)} className="btn-primary">
                                Demarrer une conversation
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* New Message Modal */}
            {isNewModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden"
                    >
                        <div className="p-5 border-b border-surface-100 flex justify-between items-center bg-surface-50">
                            <h3 className="font-bold text-lg text-slate-900">Nouveau Message</h3>
                            <button onClick={() => setIsNewModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <form onSubmit={submitNewMessage} className="p-6">
                            <div className="mb-4">
                                <label className="block text-sm font-bold text-slate-700 mb-2">Destinataire</label>
                                <SelectInput
                                    options={allUsers.map(u => ({ value: u.id, label: `${u.name} (${u.role})` }))}
                                    value={data.recipient_id}
                                    onChange={(val) => setData('recipient_id', val)}
                                    placeholder="Selectionnez un utilisateur..."
                                    error={errors.recipient_id}
                                />
                            </div>
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                                <textarea
                                    className="field w-full h-32 resize-none"
                                    placeholder="Ecrivez votre message ici..."
                                    value={data.body}
                                    onChange={e => setData('body', e.target.value)}
                                    required
                                ></textarea>
                                {errors.body && <p className="text-danger-500 text-xs mt-1">{errors.body}</p>}
                            </div>
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setIsNewModalOpen(false)} className="btn-secondary">
                                    Annuler
                                </button>
                                <button type="submit" disabled={processing} className="btn-primary disabled:opacity-50">
                                    {processing ? 'Envoi...' : 'Envoyer'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
