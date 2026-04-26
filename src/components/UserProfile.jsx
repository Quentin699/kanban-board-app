import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Download, User, Save, Trash2 } from 'lucide-react';
import { useUserStore } from '../store/useUserStore';
import { useBoardStore } from '../store/useBoardStore';

export const UserProfile = ({ isOpen, onClose }) => {
    const { user, updateUser } = useUserStore();
    const { setCards, setColumns, cards, columns } = useBoardStore();
    const [name, setName] = useState(user.name);
    const [avatarUrl, setAvatarUrl] = useState(user.avatar);
    const fileInputRef = useRef(null);

    const handleSaveProfile = () => {
        updateUser({ name, avatar: avatarUrl });
        // Optional: Add toast notification here
    };

    const handleAvatarUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleExport = () => {
        const data = {
            cards,
            columns,
            exportedAt: new Date().toISOString(),
            version: 1
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kanban-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (data.cards && data.columns) {
                        if (window.confirm('Cela va remplacer votre tableau actuel. Êtes-vous sûr ?')) {
                            setCards(data.cards);
                            setColumns(data.columns);
                            onClose(); // Close modal on success
                        }
                    } else {
                        alert('Format de fichier invalide');
                    }
                } catch (error) {
                    alert("Erreur d'analyse JSON");
                }
            };
            reader.readAsText(file);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
                    />
                    <motion.div
                        initial={{ x: '100%', opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: '100%', opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto"
                    >
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-2xl font-bold font-display text-slate-800">Profil et Paramètres</h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Profile Section */}
                            <div className="mb-10 space-y-6">
                                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Profil Utilisateur</h3>

                                <div className="flex flex-col items-center space-y-4">
                                    <div className="relative group">
                                        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 shadow-lg bg-slate-200">
                                            {avatarUrl ? (
                                                <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                    <User size={40} />
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition-colors"
                                        >
                                            <Upload size={14} />
                                        </button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleAvatarUpload}
                                            className="hidden"
                                            accept="image/*"
                                        />
                                    </div>

                                    <div className="w-full">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom d'affichage</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                                            placeholder="Entrez votre nom"
                                        />
                                    </div>

                                    <button
                                        onClick={handleSaveProfile}
                                        className="w-full py-2 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all font-medium flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
                                    >
                                        <Save size={18} />
                                        Enregistrer les modifications
                                    </button>
                                </div>
                            </div>

                            {/* Data Management Section */}
                            <div className="mb-8 space-y-4">
                                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Gestion des données</h3>

                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={handleExport}
                                        className="flex flex-col items-center justify-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-indigo-200 transition-all group"
                                    >
                                        <Download className="text-slate-400 group-hover:text-indigo-600 mb-2 transition-colors" size={24} />
                                        <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900">Exporter les données</span>
                                    </button>

                                    <label className="flex flex-col items-center justify-center p-4 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-indigo-200 transition-all group cursor-pointer">
                                        <Upload className="text-slate-400 group-hover:text-indigo-600 mb-2 transition-colors" size={24} />
                                        <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900">Importer les données</span>
                                        <input type="file" onChange={handleImport} className="hidden" accept=".json" />
                                    </label>
                                </div>
                            </div>

                            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                                <p className="text-xs text-indigo-700 leading-relaxed">
                                    <span className="font-bold">Astuce de pro :</span> Exportez vos données régulièrement pour conserver une sauvegarde de votre tableau. L'importation de données écrasera votre tableau actuel.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
