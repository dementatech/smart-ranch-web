"use client";

import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Activity,
  Cpu,
  BellRing,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative h-[85vh] flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent z-10" />
        <img
          src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?q=80&w=2070&auto=format&fit=crop"
          alt="AI Smart Ranch System"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="container relative z-20 px-4 md:px-6">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-sm font-semibold mb-6 backdrop-blur border border-emerald-400/20">
            <Brain className="w-4 h-4" />
            AI-Powered Ranch Intelligence
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Smart Ranch Management <br />
            <span className="text-emerald-400">
              Powered by AI & IoT
            </span>
          </h1>

          {/* Description */}
          <p className="text-xl text-white/90 mb-10">
            Monitor livestock health, optimize feeding, detect diseases early, 
            and increase farm productivity using real-time data, AI predictions, 
            and intelligent alerts.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/25"
            >
              Launch Smart Dashboard
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/ai-features"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white/10 text-white font-semibold rounded-xl backdrop-blur border border-white/20 hover:bg-white/20 transition-all"
            >
              Explore AI Capabilities
            </Link>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: "Health Prediction",
                icon: Activity,
              },
              {
                label: "Smart Alerts",
                icon: BellRing,
              },
              {
                label: "AI Analytics",
                icon: Cpu,
              },
              {
                label: "Decision Support",
                icon: Brain,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/10 rounded-xl px-4 py-3"
              >
                <item.icon className="w-5 h-5 text-emerald-400" />
                <span className="text-sm text-white font-medium">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
