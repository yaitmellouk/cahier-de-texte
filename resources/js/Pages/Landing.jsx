import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Custom SVG Components for the Skillz aesthetic ---

const CloudMaskTopRight = ({ className, bgColor = "#fafafa", strokeColor = "#1e293b" }) => (
    <svg width="130" height="130" viewBox="0 0 130 130" overflow="visible" className={`absolute top-0 right-0 pointer-events-none ${className}`}>
        <path d="M 0,1 
                 A 35 35 0 0 0 45 45 
                 A 35 35 0 0 0 85 85 
                 A 45 45 0 0 0 129 130 
                 L 160, 130 L 160, -30 L 0, -30 Z" fill={bgColor} />
        <path d="M 0,1 
                 A 35 35 0 0 0 45 45 
                 A 35 35 0 0 0 85 85 
                 A 45 45 0 0 0 129 130" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const CloudMaskTopLeft = ({ className, bgColor = "#fafafa", strokeColor = "#1e293b" }) => (
    <svg width="130" height="130" viewBox="0 0 130 130" overflow="visible" className={`absolute top-0 left-0 pointer-events-none ${className}`}>
        <path d="M 130,1 
                 A 35 35 0 0 1 85 45 
                 A 35 35 0 0 1 45 85 
                 A 45 45 0 0 1 1 130 
                 L -30, 130 L -30, -30 L 130, -30 Z" fill={bgColor} />
        <path d="M 130,1 
                 A 35 35 0 0 1 85 45 
                 A 35 35 0 0 1 45 85 
                 A 45 45 0 0 1 1 130" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const MarkerUnderline = ({ className }) => (
    <svg className={className} viewBox="0 0 100 12" preserveAspectRatio="none">
        <path d="M2,8 Q50,12 98,4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
);

const CheckIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
);

const StarRating = () => (
    <div className="flex text-yellow-400">
        {[1, 2, 3, 4, 5].map((star) => (
            <svg key={star} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
        ))}
    </div>
);

// --- Main Landing Component ---

export default function Landing({ auth }) {
    const { site } = usePage().props;
    const siteName = site?.name || 'Cahier Numérique';
    const siteLogo = site?.logo_url || null;
    const siteInitials = siteName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    const [activeFeature, setActiveFeature] = useState(1);

    const features = [
        {
            id: 1,
            title: "Suivi des devoirs centralisé",
            desc: "Vos devoirs en un seul clic, de la base à l'expertise. Atteignez vos objectifs n'importe où, n'importe quand.",
        },
        {
            id: 2,
            title: "Archives des leçons",
            desc: "Retrouvez tout le contenu abordé en classe. Les professeurs déposent les résumés pour permettre aux élèves de réviser.",
        },
        {
            id: 3,
            title: "Espace de communication",
            desc: "Une zone dédiée aux annonces importantes de l'établissement ou des professeurs, sans bruit parasite.",
        },
    ];

    return (
        <div className="min-h-screen bg-[#fafafa] text-slate-900 font-sans selection:bg-primary-500 selection:text-white overflow-x-hidden">
            <Head title={siteName} />

            {/* Navigation */}
            <nav className="w-full absolute top-0 z-50 py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        {siteLogo ? (
                            <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 overflow-hidden p-0.5 flex items-center justify-center">
                                <img src={siteLogo} alt={siteName} className="max-h-full max-w-full object-contain" />
                            </span>
                        ) : (
                            <div className="w-8 h-8 bg-slate-950 text-white rounded-lg flex items-center justify-center font-bold text-lg">
                                {siteInitials.charAt(0)}
                            </div>
                        )}
                        <span className="font-bold tracking-tight text-xl">{siteName}</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-10 font-medium text-[15px] text-slate-600">
                        <a href="#hero" className="text-slate-900 font-semibold">Accueil</a>
                        <a href="#about" className="hover:text-primary-600 transition-colors">À propos</a>
                        <a href="#features" className="hover:text-primary-600 transition-colors">Services</a>
                        <a href="#testimonials" className="hover:text-primary-600 transition-colors">Témoignages</a>
                    </div>

                    <div className="flex items-center gap-4">
                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex h-11 items-center justify-center rounded-full bg-slate-950 px-6 text-sm font-semibold text-white hover:bg-primary-600 transition-all duration-300"
                            >
                                Mon Espace
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="inline-flex h-11 items-center justify-center rounded-full bg-slate-950 px-8 text-[15px] font-semibold text-white hover:bg-primary-600 transition-all duration-300"
                            >
                                Connexion
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section id="hero" className="pt-40 pb-20 lg:pt-48 lg:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    {/* Left: Content */}
                    <div className="max-w-xl">
                        <h1 className="text-5xl sm:text-6xl lg:text-[70px] font-extrabold text-slate-950 leading-[1.1] tracking-tight mb-6">
                            Simplifiez votre <br />
                            <span className="relative inline-block">
                                vie scolaire
                                <MarkerUnderline className="absolute -bottom-1 left-0 w-full h-4 text-primary-500" />
                            </span>
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed pr-8">
                            Transformez votre parcours éducatif. Libérez votre potentiel et prenez le contrôle de votre organisation avec une plateforme conçue pour la clarté.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center gap-4 mb-12">
                            <Link
                                href={auth?.user ? route('dashboard') : route('login')}
                                className="w-full sm:w-auto inline-flex h-14 items-center justify-center gap-2 rounded-full bg-slate-950 px-8 text-base font-semibold text-white hover:bg-primary-600 transition-all duration-300"
                            >
                                {auth?.user ? 'Mon Espace' : 'Se connecter'} <span className="ml-1">→</span>
                            </Link>
                            <a
                                href="#features"
                                className="w-full sm:w-auto inline-flex h-14 items-center justify-center rounded-full bg-transparent border-2 border-slate-200 px-8 text-base font-semibold text-slate-950 hover:border-slate-950 transition-all duration-300"
                            >
                                En savoir plus
                            </a>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex -space-x-3">
                                <img className="w-12 h-12 rounded-full border-2 border-white object-cover" src="https://ui-avatars.com/api/?name=Alice&background=DBEAFE&color=1E40AF" alt="User" />
                                <img className="w-12 h-12 rounded-full border-2 border-white object-cover" src="https://ui-avatars.com/api/?name=Bob&background=FEF3C7&color=92400E" alt="User" />
                                <img className="w-12 h-12 rounded-full border-2 border-white object-cover" src="https://ui-avatars.com/api/?name=Charlie&background=D1FAE5&color=065F46" alt="User" />
                            </div>
                            <div>
                                <StarRating />
                                <p className="text-sm font-medium text-slate-600 mt-1">Note 4.9 par +200 élèves</p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Image & Floating Badges */}
                    <div className="relative">
                        <div className="w-full rounded-[2rem] overflow-hidden bg-slate-200 aspect-[4/5] sm:aspect-square lg:aspect-[4/5] shadow-xl border-[2px] border-slate-800">
                            <img 
                                src="/images/hero_student.png" 
                                alt="Student learning" 
                                className="w-full h-full object-cover"
                            />
                        </div>
                        {/* Cloud Mask Top Right (Outside overflow to cover borders) */}
                        <CloudMaskTopRight className="z-10" bgColor="#fafafa" strokeColor="#1e293b" />

                        {/* Floating Badge 1 (Dark) */}
                        <div className="absolute top-12 -left-8 sm:-left-12 bg-slate-950 text-white p-4 rounded-2xl shadow-xl flex flex-col gap-2 z-10 animate-pulse" style={{ animationDuration: '4s' }}>
                            <div className="text-xs font-medium text-slate-400">À faire cette semaine</div>
                            <div className="flex items-end justify-between gap-4">
                                <span className="text-2xl font-bold">12 Devoirs</span>
                                <span className="text-primary-400 text-xs font-bold bg-primary-400/20 px-2 py-1 rounded">3 En retard</span>
                            </div>
                            <div className="w-full h-8 mt-2 flex items-end gap-1">
                                <div className="w-1/6 bg-primary-500 h-[40%] rounded-sm"></div>
                                <div className="w-1/6 bg-primary-500 h-[60%] rounded-sm"></div>
                                <div className="w-1/6 bg-primary-500 h-[30%] rounded-sm"></div>
                                <div className="w-1/6 bg-primary-500 h-[80%] rounded-sm"></div>
                                <div className="w-1/6 bg-primary-500 h-[100%] rounded-sm"></div>
                                <div className="w-1/6 bg-primary-500 h-[70%] rounded-sm"></div>
                            </div>
                        </div>

                        {/* Floating Badge 2 (White) */}
                        <div className="absolute bottom-12 -right-4 sm:-right-8 bg-white text-slate-950 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-4 z-10">
                            <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
                            </div>
                            <div>
                                <div className="text-xl font-bold">100%</div>
                                <div className="text-sm text-slate-500 font-medium">Profs connectés</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Bar */}
            <section className="bg-slate-950 text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-800 text-center">
                        <div className="py-4 md:py-0">
                            <div className="text-4xl lg:text-5xl font-bold mb-2">10+</div>
                            <div className="text-slate-400 font-medium">Années d'expérience</div>
                        </div>
                        <div className="py-4 md:py-0">
                            <div className="text-4xl lg:text-5xl font-bold mb-2">200+</div>
                            <div className="text-slate-400 font-medium">Avis positifs</div>
                        </div>
                        <div className="py-4 md:py-0">
                            <div className="text-4xl lg:text-5xl font-bold mb-2">108K+</div>
                            <div className="text-slate-400 font-medium">Taux de satisfaction</div>
                        </div>
                        <div className="py-4 md:py-0">
                            <div className="text-4xl lg:text-5xl font-bold mb-2">310+</div>
                            <div className="text-slate-400 font-medium">Partenaires de confiance</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why We Are Best Section */}
            <section id="about" className="py-24 lg:py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    {/* Left: Image with Cloud Mask */}
                    <div className="relative order-2 lg:order-1">
                        <div className="w-full rounded-[2rem] overflow-hidden bg-slate-200 aspect-[4/5] sm:aspect-square shadow-xl border-[2px] border-slate-800">
                            <img 
                                src="/images/group_students.png" 
                                alt="Students group" 
                                className="w-full h-full object-cover"
                            />
                        </div>
                        {/* Cloud Mask Top Left (Outside overflow to cover borders) */}
                        <CloudMaskTopLeft className="z-10" bgColor="#fafafa" strokeColor="#1e293b" />
                    </div>

                    {/* Right: Accordion Features */}
                    <div className="order-1 lg:order-2">
                        <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-950 leading-[1.1] tracking-tight mb-6">
                            Pourquoi sommes-nous les <br />
                            <span className="relative inline-block">
                                meilleurs ?
                                <MarkerUnderline className="absolute -bottom-1 left-0 w-full h-4 text-primary-500" />
                            </span>
                        </h2>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                            Une éducation qui donne des compétences pour la vie. Rejoignez la meilleure plateforme d'apprentissage pour libérer votre potentiel.
                        </p>

                        <div className="space-y-4">
                            {features.map((feature, index) => {
                                const isActive = activeFeature === feature.id;
                                return (
                                    <div 
                                        key={feature.id}
                                        onClick={() => setActiveFeature(feature.id)}
                                        className={`cursor-pointer rounded-2xl p-6 transition-all duration-300 border-2 ${
                                            isActive 
                                            ? 'bg-primary-100 border-primary-100' 
                                            : 'bg-white border-slate-200 hover:border-primary-300'
                                        }`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className={`w-10 h-10 shrink-0 rounded flex items-center justify-center font-bold text-lg transition-colors ${
                                                isActive ? 'bg-white text-primary-600 shadow-sm' : 'bg-slate-100 text-slate-500'
                                            }`}>
                                                {index + 1}
                                            </div>
                                            <div>
                                                <h3 className={`text-xl font-bold mb-2 transition-colors ${
                                                    isActive ? 'text-slate-950' : 'text-slate-900'
                                                }`}>
                                                    {feature.title}
                                                </h3>
                                                {isActive && (
                                                    <motion.p 
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: 'auto' }}
                                                        className="text-slate-700 text-sm leading-relaxed pr-4"
                                                    >
                                                        {feature.desc}
                                                    </motion.p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section id="testimonials" className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-950 leading-[1.1] tracking-tight">
                            Ce que disent nos <br />
                            <span className="relative inline-block">
                                étudiants
                                <MarkerUnderline className="absolute -bottom-1 left-0 w-full h-4 text-primary-500" />
                            </span>
                        </h2>
                        <p className="mt-6 text-slate-600 text-lg max-w-2xl mx-auto">
                            Découvrez l'impact de notre plateforme à travers les expériences réelles de nos étudiants.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Testimonial 1 */}
                        <div className="bg-white border-2 border-slate-100 rounded-2xl p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300">
                            <div className="flex items-center gap-4 mb-6">
                                <img className="w-14 h-14 rounded-full bg-slate-100 object-cover" src="https://ui-avatars.com/api/?name=Ronald+R&background=f1f5f9&color=0f172a" alt="Ronald" />
                                <div>
                                    <h4 className="font-bold text-slate-950">Ronald Richards</h4>
                                    <p className="text-sm text-slate-500">Étudiant</p>
                                </div>
                            </div>
                            <StarRating />
                            <p className="mt-4 text-slate-600 text-[15px] leading-relaxed">
                                "En tant qu'étudiant, j'ai trouvé cette plateforme incroyablement facile à utiliser. Le contenu des cours est engageant et les fonctionnalités interactives rendent l'apprentissage agréable."
                            </p>
                        </div>
                        
                        {/* Testimonial 2 */}
                        <div className="bg-white border-2 border-slate-100 rounded-2xl p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300">
                            <div className="flex items-center gap-4 mb-6">
                                <img className="w-14 h-14 rounded-full bg-slate-100 object-cover" src="https://ui-avatars.com/api/?name=Annette+B&background=f1f5f9&color=0f172a" alt="Annette" />
                                <div>
                                    <h4 className="font-bold text-slate-950">Annette Black</h4>
                                    <p className="text-sm text-slate-500">Déléguée de classe</p>
                                </div>
                            </div>
                            <StarRating />
                            <p className="mt-4 text-slate-600 text-[15px] leading-relaxed">
                                "Cette plateforme est vraiment simple à utiliser et les leçons sont clairement structurées. J'adore à quel point les professeurs sont investis pour nous garder intéressés."
                            </p>
                        </div>

                        {/* Testimonial 3 */}
                        <div className="bg-white border-2 border-slate-100 rounded-2xl p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300">
                            <div className="flex items-center gap-4 mb-6">
                                <img className="w-14 h-14 rounded-full bg-slate-100 object-cover" src="https://ui-avatars.com/api/?name=Cody+F&background=f1f5f9&color=0f172a" alt="Cody" />
                                <div>
                                    <h4 className="font-bold text-slate-950">Cody Fisher</h4>
                                    <p className="text-sm text-slate-500">Étudiant</p>
                                </div>
                            </div>
                            <StarRating />
                            <p className="mt-4 text-slate-600 text-[15px] leading-relaxed">
                                "Étant étudiant, j'apprécie vraiment la fluidité et l'accessibilité de cette plateforme d'apprentissage. La disposition est claire et les outils interactifs soutiennent mon processus."
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Banner */}
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* We use primary-500 but mimic the angled lines of the original design using a CSS background trick */}
                <div className="bg-primary-500 rounded-3xl p-12 lg:p-20 text-center relative overflow-hidden shadow-2xl shadow-primary-500/20"
                     style={{ 
                         backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(255,255,255,0.05) 40px, rgba(255,255,255,0.05) 80px)' 
                     }}>
                    <div className="relative z-10 max-w-3xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
                            Une plateforme qui <br /> rassemble tout le monde
                        </h2>
                        <p className="text-primary-100 text-lg mb-10 max-w-2xl mx-auto">
                            Construisez des relations durables. Apprenez ensemble. Trouvez votre voie. Partagez vos idées et soyez soutenu à chaque étape.
                        </p>
                        <Link
                            href={auth?.user ? route('dashboard') : route('login')}
                            className="inline-flex h-14 items-center justify-center rounded-full bg-white px-10 text-base font-bold text-slate-950 hover:bg-slate-100 transition-all duration-300 shadow-xl"
                        >
                            {auth?.user ? 'Accéder à mon espace' : 'Se connecter'}
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 pt-20 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        {/* Brand Column */}
                        <div className="lg:col-span-1">
                            <div className="flex items-center gap-3 mb-6">
                                {siteLogo ? (
                                    <span className="w-8 h-8 rounded-lg bg-white overflow-hidden p-0.5 flex items-center justify-center">
                                        <img src={siteLogo} alt={siteName} className="max-h-full max-w-full object-contain" />
                                    </span>
                                ) : (
                                    <div className="w-8 h-8 bg-white text-slate-950 rounded-lg flex items-center justify-center font-bold text-lg">
                                        {siteInitials.charAt(0)}
                                    </div>
                                )}
                                <span className="font-bold tracking-tight text-xl text-white">{siteName}</span>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6">
                                L'éducation qui donne des compétences pour la vie. Rejoignez la meilleure plateforme pour libérer votre potentiel.
                            </p>
                            <div className="flex gap-4">
                                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white hover:bg-primary-500 transition-colors">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                                </a>
                                <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white hover:bg-primary-500 transition-colors">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                </a>
                            </div>
                        </div>

                        {/* Links Columns */}
                        <div>
                            <h4 className="text-white font-bold mb-6 text-lg">Liens Rapides</h4>
                            <ul className="space-y-4">
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">À propos</a></li>
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Cours</a></li>
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Fonctionnalités</a></li>
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Blog</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-6 text-lg">Ressources</h4>
                            <ul className="space-y-4">
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Politique de confidentialité</a></li>
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Discussion</a></li>
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">Conditions générales</a></li>
                                <li><a href="#" className="text-slate-400 hover:text-white transition-colors">FAQ</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-6 text-lg">Contactez-nous</h4>
                            <ul className="space-y-4">
                                <li className="text-slate-400 flex items-center gap-3">
                                    <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    support@cahiernumerique.com
                                </li>
                                <li className="text-slate-400 flex items-center gap-3">
                                    <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                    +33 1 23 45 67 89
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-slate-500 text-sm">
                            &copy; {new Date().getFullYear()} {siteName}. Tous droits réservés.
                        </p>
                        <div className="flex gap-6">
                            <a href="#" className="text-slate-500 text-sm hover:text-white transition-colors">Confidentialité</a>
                            <a href="#" className="text-slate-500 text-sm hover:text-white transition-colors">Sécurité</a>
                            <a href="#" className="text-slate-500 text-sm hover:text-white transition-colors">CGU</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
