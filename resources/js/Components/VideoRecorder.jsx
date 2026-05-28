import React, { useState, useRef, useCallback, useEffect } from 'react';

export default function VideoRecorder({ onRecorded, maxDuration = 300 }) {
    const [state, setState] = useState('idle'); // idle | previewing | recording | done
    const [mode, setMode] = useState(null); // 'camera' | 'screen'
    const [timer, setTimer] = useState(0);
    const [videoUrl, setVideoUrl] = useState(null);

    const videoRef = useRef(null);
    const mediaRecorder = useRef(null);
    const chunks = useRef([]);
    const stream = useRef(null);
    const interval = useRef(null);
    const onRecordedRef = useRef(onRecorded);

    // Keep ref in sync
    useEffect(() => { onRecordedRef.current = onRecorded; }, [onRecorded]);

    const fmtTimer = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    /* Callback ref — sets srcObject whenever the <video> element mounts/remounts */
    const previewRefCallback = useCallback((node) => {
        if (node && stream.current) {
            node.srcObject = stream.current;
        }
    }, []);

    /* Stop all stream tracks */
    const stopStream = useCallback(() => {
        stream.current?.getTracks().forEach(t => t.stop());
        stream.current = null;
    }, []);

    /* Core: begin MediaRecorder on current stream */
    const beginRecording = useCallback((currentStream) => {
        chunks.current = [];

        let mimeType = 'video/webm';
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
            mimeType = 'video/webm;codecs=vp9';
        } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) {
            mimeType = 'video/webm;codecs=vp8';
        }

        const mr = new MediaRecorder(currentStream, { mimeType });

        mr.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.current.push(e.data);
        };

        mr.onstop = () => {
            const blob = new Blob(chunks.current, { type: 'video/webm' });
            if (blob.size > 0) {
                const url = URL.createObjectURL(blob);
                setVideoUrl(url);
                // Convert Blob to File so Inertia's useForm can serialize it properly
                const file = new File([blob], 'recorded-video.webm', { type: 'video/webm' });
                onRecordedRef.current && onRecordedRef.current(file);
                setState('done');
            } else {
                setState('idle');
                setMode(null);
            }
            // Stop streams
            stopStream();
            clearInterval(interval.current);
        };

        mediaRecorder.current = mr;
        mr.start(1000); // collect data every second
        setState('recording');
        setTimer(0);
        interval.current = setInterval(() => {
            setTimer(t => {
                if (t + 1 >= maxDuration) {
                    // Auto-stop at max duration
                    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
                        mediaRecorder.current.stop();
                    }
                    return t;
                }
                return t + 1;
            });
        }, 1000);
    }, [maxDuration, stopStream]);

    /* Stop recording (from button click) */
    const stopRecording = useCallback(() => {
        if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
            mediaRecorder.current.stop();
        }
        clearInterval(interval.current);
    }, []);

    /* Start recording (from Commencer button — camera preview) */
    const startRecording = useCallback(() => {
        if (!stream.current) return;
        beginRecording(stream.current);
    }, [beginRecording]);

    /* Discard and reset */
    const discard = useCallback(() => {
        stopRecording();
        stopStream();
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        setVideoUrl(null);
        setTimer(0);
        setMode(null);
        setState('idle');
        onRecordedRef.current && onRecordedRef.current(null);
    }, [videoUrl, stopStream, stopRecording]);

    /* Start camera preview */
    const openCamera = useCallback(async () => {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                alert('L\'enregistrement video necessite une connexion securisee (HTTPS). Veuillez acceder au site via HTTPS ou localhost.');
                return;
            }
            stream.current = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720, facingMode: 'user' },
                audio: true,
            });
            setMode('camera');
            setState('previewing');
        } catch (err) {
            console.error('Camera access denied', err);
            alert('Impossible d\'acceder a la camera. Veuillez autoriser l\'acces.');
        }
    }, []);

    /* Start screen capture — auto-starts recording immediately */
    const openScreen = useCallback(async () => {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
                alert('Le partage d\'ecran necessite une connexion securisee (HTTPS). Veuillez acceder au site via HTTPS ou localhost.');
                return;
            }
            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: { width: 1920, height: 1080 },
                audio: true,
            });

            // Also capture microphone audio
            try {
                const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const audioTrack = micStream.getAudioTracks()[0];
                if (audioTrack) {
                    screenStream.addTrack(audioTrack);
                }
            } catch (micErr) {
                console.warn('Microphone not available, screen recording will have no mic audio', micErr);
            }

            // Listen for user stopping screen share via browser UI
            screenStream.getVideoTracks()[0].onended = () => {
                // Stop the MediaRecorder — onstop handler will save the blob
                if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
                    mediaRecorder.current.stop();
                    clearInterval(interval.current);
                }
            };

            stream.current = screenStream;
            setMode('screen');

            // Auto-start recording immediately for screen share
            beginRecording(screenStream);
        } catch (err) {
            console.error('Screen share denied', err);
            if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
                alert('Impossible de partager l\'ecran. Veuillez autoriser l\'acces.');
            }
        }
    }, [beginRecording]);

    /* Cleanup on unmount */
    useEffect(() => {
        return () => {
            stream.current?.getTracks().forEach(t => t.stop());
            clearInterval(interval.current);
        };
    }, []);

    return (
        <div className="space-y-3">
            {/* Idle state — show buttons */}
            {state === 'idle' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Camera button */}
                    <button
                        type="button"
                        onClick={openCamera}
                        className="flex items-center justify-center gap-3 bg-surface-50 border-2 border-dashed border-surface-300 rounded-xl px-5 py-6 hover:bg-surface-100 hover:border-primary-300 transition-colors group"
                    >
                        <div className="w-11 h-11 rounded-full bg-danger-50 flex items-center justify-center group-hover:bg-danger-100 transition-colors flex-shrink-0">
                            <svg className="w-5 h-5 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-700 group-hover:text-primary-700">Camera</p>
                            <p className="text-xs text-slate-400 mt-0.5">Max {Math.floor(maxDuration / 60)} min</p>
                        </div>
                    </button>

                    {/* Screen recording button */}
                    <button
                        type="button"
                        onClick={openScreen}
                        className="flex items-center justify-center gap-3 bg-surface-50 border-2 border-dashed border-surface-300 rounded-xl px-5 py-6 hover:bg-surface-100 hover:border-primary-300 transition-colors group"
                    >
                        <div className="w-11 h-11 rounded-full bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors flex-shrink-0">
                            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-bold text-slate-700 group-hover:text-primary-700">Ecran</p>
                            <p className="text-xs text-slate-400 mt-0.5">Partager l'ecran</p>
                        </div>
                    </button>
                </div>
            )}

            {/* Previewing — camera preview only (screen skips this) */}
            {state === 'previewing' && (
                <div className="relative rounded-xl overflow-hidden bg-black">
                    <video ref={previewRefCallback} autoPlay muted playsInline className="w-full aspect-video object-cover" />
                    {/* Mode badge */}
                    <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg bg-slate-600">
                            Camera
                        </span>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-4 flex items-center justify-center gap-4">
                        <button type="button" onClick={discard}
                            className="px-4 py-2 bg-white/20 text-white text-sm font-semibold rounded-lg hover:bg-white/30 transition backdrop-blur-sm"
                        >
                            Annuler
                        </button>
                        <button type="button" onClick={startRecording}
                            className="px-6 py-2.5 bg-danger-600 text-white text-sm font-bold rounded-lg hover:bg-danger-700 transition flex items-center gap-2 shadow-lg"
                        >
                            <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
                            Commencer
                        </button>
                    </div>
                </div>
            )}

            {/* Recording */}
            {state === 'recording' && (
                <div className="relative rounded-xl overflow-hidden bg-black">
                    <video ref={previewRefCallback} autoPlay muted playsInline className="w-full aspect-video object-cover" />
                    {/* Recording overlay */}
                    <div className="absolute top-4 left-4 flex items-center gap-2 bg-danger-600 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                        <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                        REC {fmtTimer(timer)}
                    </div>
                    {/* Mode badge */}
                    <div className="absolute top-4 right-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white/80 shadow-lg ${mode === 'screen' ? 'bg-primary-600/80' : 'bg-slate-600/80'}`}>
                            {mode === 'screen' ? 'Ecran' : 'Camera'}
                        </span>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-4 flex items-center justify-center">
                        <button type="button" onClick={stopRecording}
                            className="px-6 py-2.5 bg-white text-danger-600 text-sm font-bold rounded-lg hover:bg-slate-100 transition flex items-center gap-2 shadow-lg"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
                            Arreter l'enregistrement
                        </button>
                    </div>
                    {/* Progress bar */}
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20">
                        <div className="h-full bg-danger-500 transition-all" style={{ width: `${(timer / maxDuration) * 100}%` }} />
                    </div>
                </div>
            )}

            {/* Done — show recorded video */}
            {state === 'done' && videoUrl && (
                <div className="space-y-3">
                    <div className="relative rounded-xl overflow-hidden bg-black">
                        <video ref={videoRef} src={videoUrl} controls playsInline className="w-full aspect-video" />
                    </div>
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={discard}
                            className="flex items-center gap-2 px-4 py-2 bg-danger-50 text-danger-700 text-sm font-semibold rounded-lg hover:bg-danger-100 transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            Supprimer et refaire
                        </button>
                        <span className="text-xs text-success-600 font-medium flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                            {mode === 'screen' ? 'Ecran enregistre' : 'Video enregistree'} ({fmtTimer(timer)})
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
