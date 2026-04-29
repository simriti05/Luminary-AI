/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Sparkles, Check, ChevronRight, Layout, Moon, Sun, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type Style = {
  id: string;
  name: string;
  description: string;
  prompt: string;
  preview: string;
};

const STYLES: Style[] = [
  {
    id: 'corporate-pro',
    name: 'Corporate Executive',
    description: 'Clean studio background with formal attire. Perfect for LinkedIn.',
    prompt: 'Professional corporate headshot, wearing a tailored business suit, solid neutral studio background, high-end studio lighting, sharp focus on eyes, confident expression.',
    preview: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: 'tech-minimal',
    name: 'Modern Tech',
    description: 'Soft office bokeh background with casual-smart attire.',
    prompt: 'Modern tech professional headshot, wearing a clean sweater or button-down shirt, blurred modern tech office background with soft bokeh, natural window lighting, approachable smile.',
    preview: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: 'outdoor-natural',
    name: 'Outdoor Natural',
    description: 'Natural light in a garden or park setting. Fresh and bright.',
    prompt: 'Outdoor portrait, natural golden hour sunlight, lush green park background with soft depth of field, wearing comfortable casual-professional attire, soft natural skin tones.',
    preview: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: 'urban-modern',
    name: 'Urban Creative',
    description: 'Sharp urban aesthetics with city architecture.',
    prompt: 'Creative headshot in an urban setting, architectural elements in background, dramatic cinematic lighting, wearing modern minimalist attire, artistic and professional mood.',
    preview: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400&h=400'
  }
];

export default function App() {
  const [step, setStep] = useState<'upload' | 'style' | 'result'>('upload');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<Style | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const LOADING_MESSAGES = [
    "Analyzing facial landmarks...",
    "Adjusting studio lighting...",
    "Matching skin tones...",
    "Finishing attire textures...",
    "Sharpening the final render..."
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setStep('style');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!uploadedImage || !selectedStyle) return;

    setIsGenerating(true);
    setError(null);
    setStep('result');

    // Message rotation interval
    const interval = setInterval(() => {
      setLoadingMessageIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 2500);

    try {
      const base64Data = uploadedImage.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: "image/jpeg",
              },
            },
            {
              text: `This is a reference photo of a person. Please generate a new high-quality professional headshot of this exact same person based on their facial features, ethnicity, and hair. 
              
              Style instructions: ${selectedStyle.prompt}
              
              Requirement: Keep the identity of the person consistent with the reference photo but transform the setting, attire, and lighting to look like a multi-million dollar studio production. Output ONLY the image.`,
            },
          ],
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setResultImage(`data:image/png;base64,${part.inlineData.data}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        throw new Error("Failed to generate headshot. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during generation.");
    } finally {
      setIsGenerating(false);
      clearInterval(interval);
    }
  };

  const reset = () => {
    setStep('upload');
    setUploadedImage(null);
    setSelectedStyle(null);
    setResultImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans selection:bg-black selection:text-white">
      {/* Header */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 font-semibold text-xl tracking-tight">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white">
            <Camera size={18} />
          </div>
          <span>Luminary AI</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-500">
          <a href="#" className="hover:text-black transition-colors">How it works</a>
          <a href="#" className="hover:text-black transition-colors">Styles</a>
          <a href="#" className="hover:text-black transition-colors">Pricing</a>
          <button className="bg-black text-white px-4 py-2 rounded-full hover:bg-gray-800 transition-all">Get Started</button>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-[1fr_400px] gap-12 items-start">
          
          {/* Main Interaction Area */}
          <div className="space-y-8">
            <AnimatePresence mode="wait">
              {step === 'upload' && (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <h1 className="text-5xl font-bold tracking-tight leading-tight">
                      Professional headshots, <br />
                      <span className="text-gray-400">no studio required.</span>
                    </h1>
                    <p className="text-xl text-gray-500 max-w-xl">
                      Upload one casual selfie and let our AI transform you into a professional version of yourself in seconds.
                    </p>
                  </div>

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative border-2 border-dashed border-gray-200 rounded-3xl p-12 text-center hover:border-black transition-all cursor-pointer bg-white"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      accept="image/*" 
                      className="hidden" 
                    />
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                        <Upload className="text-gray-400 group-hover:text-black transition-colors" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-lg font-medium">Click to upload your casual selfie</p>
                        <p className="text-sm text-gray-400">Works best with clear, front-facing faces</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="aspect-[3/4] rounded-2xl bg-gray-100 overflow-hidden relative">
                        <img 
                          src={`https://picsum.photos/seed/face${i}/600/800`} 
                          alt="Sample" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover grayscale opacity-50" 
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 'style' && (
                <motion.div
                  key="style"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
                    <span className="flex items-center gap-2 text-black"><Check size={14} /> Upload</span>
                    <ChevronRight size={14} />
                    <span className="text-black">Select Style</span>
                    <ChevronRight size={14} />
                    <span>Generate</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold">Choose your desired aesthetic</h2>
                    <p className="text-gray-500">Our AI will adapt the lighting and attire to match your selection.</p>
                  </div>

                  <div className="grid md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_380px] gap-8 items-start">
                    {/* Style List */}
                    <div className="grid gap-4">
                      {STYLES.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedStyle(style)}
                          className={`text-left p-5 rounded-3xl border-2 transition-all group ${
                            selectedStyle?.id === style.id ? 'border-black bg-black text-white' : 'border-gray-100 bg-white hover:border-gray-300'
                          }`}
                        >
                          <div className="flex gap-4 items-center">
                            <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 grayscale group-hover:grayscale-0 transition-all">
                              <img src={style.preview} alt={style.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <p className="font-bold">{style.name}</p>
                                {selectedStyle?.id === style.id && <Check size={16} className="text-white" />}
                              </div>
                              <p className={`text-sm ${selectedStyle?.id === style.id ? 'text-gray-400' : 'text-gray-500'}`}>
                                {style.description}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Large Preview */}
                    <div className="sticky top-32 hidden md:block">
                      <div className="bg-white rounded-[2rem] border border-gray-100 p-3 shadow-sm space-y-4">
                        <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 relative group">
                          <AnimatePresence mode="wait">
                            <motion.img
                              key={selectedStyle?.id || 'placeholder'}
                              initial={{ opacity: 0, scale: 1.05 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.4 }}
                              src={selectedStyle?.preview || STYLES[0].preview}
                              alt="Style Preview"
                              className="w-full h-full object-cover"
                            />
                          </AnimatePresence>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                            <p className="text-white text-sm font-medium">Style Reference: {selectedStyle?.name || STYLES[0].name}</p>
                          </div>
                        </div>
                        <div className="px-2 pb-2">
                          <h4 className="font-bold text-lg">{selectedStyle?.name || 'Select a Style'}</h4>
                          <p className="text-sm text-gray-400 leading-relaxed">
                            {selectedStyle?.description || 'Pick an aesthetic to see a preview of how our AI will transform your headshot.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button 
                      onClick={() => setStep('upload')}
                      className="flex-1 py-4 px-6 border border-gray-200 rounded-full font-medium hover:bg-gray-50 transition-colors"
                    >
                      Back
                    </button>
                    <button 
                      disabled={!selectedStyle}
                      onClick={handleGenerate}
                      className="flex-[2] py-4 px-6 bg-black text-white rounded-full font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Sparkles size={18} />
                      Generate My Headshots
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'result' && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
                    <span className="flex items-center gap-2 text-black"><Check size={14} /> Upload</span>
                    <ChevronRight size={14} />
                    <span className="flex items-center gap-2 text-black"><Check size={14} /> Style</span>
                    <ChevronRight size={14} />
                    <span className="text-black">Result</span>
                  </div>

                  <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
                    <div className="aspect-[3/4] relative bg-gray-50 flex items-center justify-center overflow-hidden">
                      {isGenerating ? (
                        <div className="text-center space-y-6 p-12">
                          <div className="relative w-24 h-24 mx-auto">
                            <motion.div 
                              animate={{ 
                                rotate: 360,
                                scale: [1, 1.1, 1],
                              }}
                              transition={{ 
                                rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                              }}
                              className="absolute inset-0 border-4 border-t-black border-r-black border-b-transparent border-l-transparent rounded-full"
                            />
                            <div className="absolute inset-2 bg-gray-100 rounded-full flex items-center justify-center">
                              <Sparkles className="text-gray-400 animate-pulse" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xl font-semibold">{LOADING_MESSAGES[loadingMessageIndex]}</p>
                            <p className="text-gray-500">Our AI is recreating your features, adjusting lighting, and studio-tuning the result.</p>
                          </div>
                          
                          {/* Animated Loading Bar */}
                          <div className="max-w-xs mx-auto h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ x: "-100%" }}
                              animate={{ x: "100%" }}
                              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                              className="w-1/2 h-full bg-black/20"
                            />
                          </div>
                        </div>
                      ) : resultImage ? (
                        <motion.img 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          src={resultImage} 
                          alt="Generated Headshot" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      ) : error ? (
                        <div className="text-center p-12 space-y-4">
                           <AlertCircle className="mx-auto text-red-500" size={48} />
                           <p className="text-lg font-medium">Something went wrong</p>
                           <p className="text-gray-500 text-sm max-w-xs mx-auto">{error}</p>
                           <button onClick={handleGenerate} className="text-black underline font-medium">Try Again</button>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {!isGenerating && resultImage && (
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={reset}
                        className="flex-1 py-4 bg-gray-100 rounded-full font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                      >
                        <RefreshCw size={18} />
                        New Headshot
                      </button>
                      <button className="flex-[2] py-4 bg-black text-white rounded-full font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-black/10">
                        <Download size={18} />
                        Download High-Res
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar / Info */}
          <aside className="space-y-8 sticky top-32">
            <div className="bg-white border border-gray-100 rounded-[2rem] p-8 space-y-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
                  <Layout size={20} />
                </div>
                <div>
                   <p className="font-semibold text-sm">Magic Studio v2.0</p>
                   <p className="text-xs text-gray-400">Powered by Luminary Engine</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-50">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Current Progress</p>
                <div className="space-y-4">
                  {[
                    { label: 'Upload Portrait', status: uploadedImage ? 'completed' : 'active' },
                    { label: 'Choose Aesthetic', status: selectedStyle ? 'completed' : uploadedImage ? 'active' : 'pending' },
                    { label: 'AI Generation', status: resultImage ? 'completed' : isGenerating ? 'active' : 'pending' }
                  ].map((step, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        step.status === 'completed' ? 'bg-black border-black text-white' : 
                        step.status === 'active' ? 'border-black' : 'border-gray-200'
                      }`}>
                        {step.status === 'completed' && <Check size={10} />}
                        {step.status === 'active' && <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" />}
                      </div>
                      <span className={`text-sm ${step.status === 'pending' ? 'text-gray-300' : 'text-gray-700 font-medium'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] p-8 space-y-4 bg-gradient-to-br from-black to-gray-800 text-white relative overflow-hidden">
               <Sparkles className="absolute top-4 right-4 text-white/10" size={80} />
               <h3 className="text-xl font-bold relative z-10">Go Unlimited</h3>
               <p className="text-gray-300 text-sm relative z-10 leading-relaxed">
                 Unlock 4K exports, 50+ premium styles, and priority generation for just $19/mo.
               </p>
               <button className="w-full py-3 bg-white text-black rounded-full text-sm font-bold relative z-10 hover:bg-gray-100 transition-colors">
                 Upgrade to Pro
               </button>
            </div>
          </aside>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-20 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-semibold">
            <div className="w-6 h-6 bg-black rounded flex items-center justify-center text-white">
              <Camera size={14} />
            </div>
            <span>Luminary AI</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 Luminary AI. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-black">Terms</a>
            <a href="#" className="hover:text-black">Privacy</a>
            <a href="#" className="hover:text-black">Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
