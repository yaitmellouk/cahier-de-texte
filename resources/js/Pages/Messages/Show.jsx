import React, { useRef, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { motion } from 'framer-motion';

export default function Show({ auth, conversation }) {
    const { data, setData, post, processing, reset } = useForm({
        body: '',
    });

    const messagesEndRef = useRef(null);

    const otherUser = conversation.users.find(u => u.id !== auth.user.id);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [conversation.messages]);

    const submitReply = (e) => {
        e.preventDefault();
        post(route('messages.reply', conversation.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset('body');
                setTimeout(scrollToBottom, 100);
            },
        });
    };

    return (
        <AuthenticatedLayout

            header={
                <div className="flex items-center gap-4">
                    <Link href={route('messages.index')} className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-500 hover:text-primary-600 shadow-sm transition-colors border border-surface-100">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold">
                            {otherUser ? otherUser.name.substring(0, 2).toUpperCase() : '?'}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 leading-tight">
                                {otherUser ? otherUser.name : 'Utilisateur inconnu'}
                            </h2>
                            <p className="text-xs font-semibold text-primary-600">{otherUser ? otherUser.role.toUpperCase() : ''}</p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title={`Message - ${otherUser?.name || 'Inconnu'}`} />

            <div className="py-6 max-w-4xl mx-auto h-[calc(100vh-180px)] min-h-[500px] flex flex-col">
                <div className="flex-1 card overflow-hidden flex flex-col relative">

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col justify-start">
                        {conversation.messages.length > 0 ? (
                            conversation.messages.map((message, i) => {
                                const isMe = message.sender_id === auth.user.id;

                                return (
                                    <motion.div
                                        key={message.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                                    >
                                        <div
                                            className={`max-w-[75%] px-5 py-3 rounded-xl ${
                                                isMe
                                                ? 'bg-primary-600 text-white rounded-tr-sm shadow-md'
                                                : 'bg-surface-100 text-slate-900 rounded-tl-sm'
                                            }`}
                                        >
                                            <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{message.body}</p>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 px-1">
                                            <span className="text-[10px] font-medium text-slate-400">
                                                {new Date(message.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {isMe && message.read_at && (
                                                 <svg className="w-3.5 h-3.5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <div className="text-center text-slate-500 m-auto">Aucun message pour le moment.</div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-surface-50 border-t border-surface-100">
                        <form onSubmit={submitReply} className="flex gap-3">
                            <input
                                type="text"
                                className="field flex-1 rounded-full px-6 py-3"
                                placeholder="Ecrivez votre message..."
                                value={data.body}
                                onChange={e => setData('body', e.target.value)}
                                required
                                autoComplete="off"
                            />
                            <button
                                type="submit"
                                disabled={processing || !data.body.trim()}
                                className="w-12 h-12 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex-shrink-0"
                            >
                                <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
