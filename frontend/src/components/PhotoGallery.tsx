import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { useTranslation } from "react-i18next";

interface GalleryImage {
    id: number;
    url: string;
    caption: string;
    tag: string;
}

const GALLERY_IMAGES: GalleryImage[] = [
    {
        id: 1,
        url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
        caption: "Collecte de données et déploiement terrain - Équipe QuickSales",
        tag: "Data Collection"
    },
    {
        id: 2,
        url: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80",
        caption: "Audit de marché et analyse stratégique pour multinationales",
        tag: "Market Audit"
    },
    {
        id: 3,
        url: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80",
        caption: "Campagnes de vente directe et activation de marques",
        tag: "Distribution"
    },
    {
        id: 4,
        url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
        caption: "Formation de nos agents et superviseurs de terrain",
        tag: "Training"
    },
    {
        id: 5,
        url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
        caption: "Restitution des données d'impact & tableaux de bord",
        tag: "Analytics"
    },
    {
        id: 6,
        url: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80",
        caption: "Visites commerciales et couverture de plus de 9 586 points de vente",
        tag: "Field Work"
    }
];

export const PhotoGallery: React.FC = () => {
    const { t } = useTranslation();
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
    const [isHovered, setIsHovered] = useState(false);

    return (
        <section className="py-20 bg-slate-900 text-white overflow-hidden relative">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#ff642f]/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            <div className="container mx-auto px-4 mb-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#ff642f]/20 border border-[#ff642f]/30 text-[#ff642f] text-xs font-bold uppercase tracking-wider mb-4">
                            <Camera className="w-4 h-4" />
                            {t("gallery_badge", "Immersion Terrain")}
                        </div>
                        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                            QuickSales <span className="text-[#ff642f]">En Action</span>
                        </h2>
                        <p className="text-slate-400 mt-3 max-w-xl text-base md:text-lg">
                            Découvrez nos équipes sur le terrain : audits, collectes de données massives, activations commerciales et événements à travers le Burundi.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-medium italic">
                            {isHovered ? "Défilement en pause" : "Glissez ou cliquez pour agrandir"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Infinite Horizontal Carousel */}
            <div 
                className="relative w-full overflow-hidden flex"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <motion.div
                    className="flex gap-6 whitespace-nowrap cursor-grab active:cursor-grabbing"
                    animate={{
                        x: isHovered ? 0 : ["0%", "-50%"]
                    }}
                    transition={{
                        repeat: Infinity,
                        ease: "linear",
                        duration: 35
                    }}
                >
                    {/* Double image list to guarantee smooth continuous loop */}
                    {[...GALLERY_IMAGES, ...GALLERY_IMAGES].map((img, idx) => (
                        <div
                            key={`${img.id}-${idx}`}
                            onClick={() => setSelectedImage(img)}
                            className="relative group w-[300px] md:w-[420px] h-[240px] md:h-[300px] flex-shrink-0 rounded-2xl overflow-hidden bg-slate-800 border border-slate-800 hover:border-[#ff642f]/50 transition-all duration-300 shadow-xl cursor-pointer"
                        >
                            <img
                                src={img.url}
                                alt={img.caption}
                                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                            />
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

                            {/* Tag */}
                            <div className="absolute top-4 left-4">
                                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white text-xs font-semibold">
                                    {img.tag}
                                </span>
                            </div>

                            {/* Enlarge icon */}
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[#ff642f] text-white p-2 rounded-full shadow-lg">
                                <Maximize2 className="w-4 h-4" />
                            </div>

                            {/* Caption */}
                            <div className="absolute bottom-4 left-4 right-4">
                                <p className="text-sm font-medium text-white line-clamp-2 leading-snug">
                                    {img.caption}
                                </p>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Modal / Lightbox */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
                        onClick={() => setSelectedImage(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setSelectedImage(null)}
                                className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-[#ff642f] text-white p-2.5 rounded-full backdrop-blur-md transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="relative aspect-video w-full bg-black">
                                <img
                                    src={selectedImage.url}
                                    alt={selectedImage.caption}
                                    className="w-full h-full object-contain"
                                />
                            </div>

                            <div className="p-6 bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <span className="text-xs uppercase tracking-wider font-bold text-[#ff642f] block mb-1">
                                        {selectedImage.tag}
                                    </span>
                                    <h3 className="text-lg font-bold text-white">
                                        {selectedImage.caption}
                                    </h3>
                                </div>
                                <span className="text-xs text-slate-400">QuickSales Burundi</span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default PhotoGallery;
