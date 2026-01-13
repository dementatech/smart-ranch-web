"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Star, Cpu } from "lucide-react";
import Logo from "../global/logo";

const images = [
  {
    src: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?q=80&w=2070&auto=format&fit=crop",
    title: "AI-Powered Farm Management",
    description:
      "Monitor crops, livestock, and operations in real time using intelligent analytics and predictive insights.",
    rating: 99.2,
  },
  {
    src: "https://images.unsplash.com/photo-1524594154908-edd6462d0c61?q=80&w=2070&auto=format&fit=crop",
    title: "Smart Crop Monitoring",
    description:
      "Detect crop stress, pests, and diseases early using AI-driven satellite and sensor data.",
    rating: 98.7,
  },
  {
    src: "https://images.unsplash.com/photo-1592982537447-6f2a6e351b86?q=80&w=2070&auto=format&fit=crop",
    title: "Livestock Health Intelligence",
    description:
      "Track animal health, movement, and productivity using smart tags and machine learning.",
    rating: 97.9,
  },
  {
    src: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2072&auto=format&fit=crop",
    title: "Sustainable Smart Agriculture",
    description:
      "Optimize water usage, reduce waste, and maximize yields with AI-powered sustainability tools.",
    rating: 99.5,
  },
];

export default function CustomCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="relative w-full h-full min-h-[600px] overflow-hidden rounded-[32px] group"
      style={{
        clipPath: "inset(0 0 0 0 round 40px 140px 40px 40px)",
      }}
    >
      {/* Background Images */}
      {images.map((image, index) => (
        <div
          key={image.src}
          className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out transform",
            index === currentIndex
              ? "opacity-100 scale-100"
              : "opacity-0 scale-105"
          )}
        >
          <Image
            src={image.src}
            alt={image.title}
            fill
            className="object-cover"
            priority={index === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
        </div>
      ))}

      {/* Glass Logo Badge */}
      <div className="absolute top-8 left-8 z-30">
        <div className="glass px-4 py-2 rounded-2xl flex items-center shadow-xl border border-white/30">
          <Logo size="sm" />
        </div>
      </div>

      {/* Text Overlay */}
      <div className="absolute bottom-12 left-12 right-12 z-30 space-y-4">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-1 bg-emerald-500/20 backdrop-blur-md px-2 py-1 rounded-lg border border-emerald-500/30">
              <Cpu className="w-3 h-3 text-emerald-400" />
              <span className="text-xs font-bold text-emerald-400">
                {images[currentIndex].rating}% Accuracy
              </span>
            </div>

            <span className="text-xs font-medium text-white/60 tracking-wider uppercase bg-white/5 backdrop-blur-sm px-2 py-1 rounded-lg border border-white/10">
              AI INSIGHTS
            </span>
          </div>

          <h2 className="text-3xl font-bold text-white leading-tight tracking-tight mb-2">
            {images[currentIndex].title}
          </h2>

          <p className="text-white/70 text-sm max-w-md leading-relaxed line-clamp-3">
            {images[currentIndex].description}
          </p>
        </div>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-12 right-12 flex space-x-2 z-30">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={cn(
              "h-1.5 rounded-full transition-all duration-500",
              index === currentIndex
                ? "bg-emerald-400 w-8"
                : "bg-white/30 w-3 hover:bg-white/50"
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
