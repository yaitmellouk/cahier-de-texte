import React, { useRef, useEffect, useState, useCallback } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { motion } from 'framer-motion';

/* ── Online helpers ─────────────────────────────────────────────────── */
function useOnlineStatus(user) {
    if (!user?.last_seen_at) return { isOnline: false, label: 'Hors ligne' };
    const lastSeen = new Date(user.last_seen_at);
    const diffMin = Math.floor((Date.now() - lastSeen.getTime()) / 60000);
    if (diffMin < 5) return { isOnline: true, label: 'En ligne' };
    if (diffMin < 60) return { isOnline: false, label: `Vu il y a ${diffMin} min` };
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return { isOnline: false, label: `Vu il y a ${diffH}h` };
    return {
        isOnline: false,
        label: `Vu le ${lastSeen.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`,
    };
}

/* ── Audio player for voice messages ───────────────────────────────── */
function AudioPlayer({ url }) {
    const audioRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);

    const toggle = () => {
        if (!audioRef.current) return;
        if (playing) { audioRef.current.pause(); }
        else { audioRef.current.play(); }
        setPlaying(!playing);
    };

    const fmtTime = (s) => {
        if (!s || isNaN(s)) return '0:00';
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex items-center gap-3 min-w-[200px]">
            <audio
                ref={audioRef}
                src={url}
                preload="metadata"
                onLoadedMetadata={() => setDuration(audioRef.current.duration)}
                onTimeUpdate={() => setProgress(audioRef.current.currentTime)}
                onEnded={() => { setPlaying(false); setProgress(0); }}
            />
            <button type="button" onClick={toggle}
                className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 hover:bg-white/30 transition"
            >
                {playing ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
                ) : (
                    <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                )}
            </button>
            <div className="flex-1 min-w-0">
                <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-white/70 rounded-full transition-all"
                        style={{ width: duration ? `${(progress / duration) * 100}%` : '0%' }}
                    />
                </div>
                <div className="flex justify-between mt-1">
                    <span className="text-[10px] opacity-70">{fmtTime(progress)}</span>
                    <span className="text-[10px] opacity-70">{fmtTime(duration)}</span>
                </div>
            </div>
        </div>
    );
}

/* ── Audio recorder hook ───────────────────────────────────────────── */
function useAudioRecorder() {
    const [recording, setRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [timer, setTimer] = useState(0);
    const mediaRecorder = useRef(null);
    const chunks = useRef([]);
    const interval = useRef(null);

    const start = useCallback(async () => {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                alert('L\'enregistrement audio nécessite une connexion sécurisée (HTTPS). Veuillez accéder au site via HTTPS ou localhost.');
                return;
            }
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            chunks.current = [];
            mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.current.push(e.data); };
            mr.onstop = () => {
                const blob = new Blob(chunks.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                stream.getTracks().forEach(t => t.stop());
            };
            mediaRecorder.current = mr;
            mr.start();
            setRecording(true);
            setTimer(0);
            interval.current = setInterval(() => setTimer(t => t + 1), 1000);
        } catch (err) {
            console.error('Mic access denied', err);
        }
    }, []);

    const stop = useCallback(() => {
        if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
            mediaRecorder.current.stop();
        }
        setRecording(false);
        clearInterval(interval.current);
    }, []);

    const discard = useCallback(() => {
        setAudioBlob(null);
        setTimer(0);
    }, []);

    return { recording, audioBlob, timer, start, stop, discard };
}

/* ── Main component ────────────────────────────────────────────────── */
export default function Show({ auth, conversation }) {
    const [body, setBody] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    const otherUser = conversation.users.find(u => u.id !== auth.user.id);
    const status = useOnlineStatus(otherUser);
    const { recording, audioBlob, timer, start, stop, discard } = useAudioRecorder();

    const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    useEffect(scrollToBottom, [conversation.messages]);

    const fmtTimer = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

    /* Send text message */
    const submitText = (e) => {
        e.preventDefault();
        if (!body.trim()) return;
        setSending(true);
        router.post(route('messages.reply', conversation.id), { body }, {
            preserveScroll: true,
            onSuccess: () => { setBody(''); setTimeout(scrollToBottom, 100); },
            onFinish: () => setSending(false),
        });
    };

    /* Send audio message */
    const sendAudio = () => {
        if (!audioBlob) return;
        setSending(true);
        const formData = new FormData();
        formData.append('audio', audioBlob, 'voice-message.webm');
        router.post(route('messages.reply', conversation.id), formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { discard(); setTimeout(scrollToBottom, 100); },
            onFinish: () => setSending(false),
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
                        <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold">
                                {otherUser ? otherUser.name.substring(0, 2).toUpperCase() : '?'}
                            </div>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${status.isOnline ? 'bg-success-500' : 'bg-slate-300'}`} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 leading-tight">
                                {otherUser ? otherUser.name : 'Utilisateur inconnu'}
                            </h2>
                            <p className={`text-xs font-semibold ${status.isOnline ? 'text-success-600' : 'text-slate-400'}`}>
                                {status.label}
                            </p>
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
                            conversation.messages.map((message) => {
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
                                            {/* Audio message */}
                                            {message.audio_url && (
                                                <AudioPlayer url={message.audio_url} />
                                            )}
                                            {/* Text message */}
                                            {message.body && (
                                                <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{message.body}</p>
                                            )}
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

                        {/* Audio preview (recorded but not sent yet) */}
                        {audioBlob && !recording && (
                            <div className="flex items-center gap-3 mb-3 bg-primary-50 rounded-xl px-4 py-3 border border-primary-100">
                                <div className="flex-1 flex items-center gap-3 text-primary-700">
                                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                    </svg>
                                    <span className="text-sm font-medium">Message vocal pret</span>
                                </div>
                                <button type="button" onClick={discard}
                                    className="p-2 text-slate-400 hover:text-danger-600 transition-colors rounded-lg"
                                    title="Supprimer"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                                <button type="button" onClick={sendAudio} disabled={sending}
                                    className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-md flex-shrink-0"
                                >
                                    <svg className="w-5 h-5 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                                </button>
                            </div>
                        )}

                        {/* Recording indicator */}
                        {recording && (
                            <div className="flex items-center gap-3 mb-3 bg-danger-50 rounded-xl px-4 py-3 border border-danger-100">
                                <div className="w-3 h-3 rounded-full bg-danger-500 animate-pulse" />
                                <span className="text-sm font-bold text-danger-700 flex-1">Enregistrement... {fmtTimer(timer)}</span>
                                <button type="button" onClick={stop}
                                    className="px-4 py-2 bg-danger-600 text-white text-sm font-semibold rounded-lg hover:bg-danger-700 transition"
                                >
                                    Arreter
                                </button>
                            </div>
                        )}

                        {/* Text input + controls */}
                        {!recording && !audioBlob && (
                            <form onSubmit={submitText} className="flex gap-3">
                                <input
                                    type="text"
                                    className="field flex-1 rounded-full px-6 py-3"
                                    placeholder="Ecrivez votre message..."
                                    value={body}
                                    onChange={e => setBody(e.target.value)}
                                    autoComplete="off"
                                />
                                {/* Mic button */}
                                <button
                                    type="button"
                                    onClick={start}
                                    className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-danger-50 hover:text-danger-600 transition-colors flex-shrink-0"
                                    title="Message vocal"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                    </svg>
                                </button>
                                {/* Send button */}
                                <button
                                    type="submit"
                                    disabled={sending || !body.trim()}
                                    className="w-12 h-12 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex-shrink-0"
                                >
                                    <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
