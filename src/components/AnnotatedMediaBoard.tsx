import React, { useState, useRef } from 'react';
import { Plus, Pin, Trash2, Tag, Info, Sparkles } from 'lucide-react';
import { MediaAttachment, MediaPin } from '../types';

interface AnnotatedMediaBoardProps {
  media: MediaAttachment;
  onUpdateMedia: (updated: MediaAttachment) => void;
  isPrivacyMode: boolean;
}

export default function AnnotatedMediaBoard({ media, onUpdateMedia, isPrivacyMode }: AnnotatedMediaBoardProps) {
  const [pins, setPins] = useState<MediaPin[]>(media.pins || []);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  
  // States for adding a new pin
  const [newPinCoords, setNewPinCoords] = useState<{ x: number; y: number } | null>(null);
  const [newPinNote, setNewPinNote] = useState('');
  const [newPinColor, setNewPinColor] = useState<'emerald' | 'blue' | 'rose' | 'amber'>('rose');
  
  const containerRef = useRef<HTMLDivElement>(null);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    
    setNewPinCoords({ x, y });
  };

  const handleSavePin = () => {
    if (!newPinCoords || !newPinNote.trim()) return;

    const newPin: MediaPin = {
      id: 'pin-' + Date.now(),
      x: newPinCoords.x,
      y: newPinCoords.y,
      note: newPinNote.trim(),
      color: newPinColor
    };

    const updatedPins = [...pins, newPin];
    setPins(updatedPins);
    onUpdateMedia({
      ...media,
      pins: updatedPins
    });

    // Reset pin entry
    setNewPinCoords(null);
    setNewPinNote('');
  };

  const handleDeletePin = (pinId: string) => {
    const updatedPins = pins.filter(p => p.id !== pinId);
    setPins(updatedPins);
    onUpdateMedia({
      ...media,
      pins: updatedPins
    });
  };

  const colorStyles = {
    rose: { bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500', lightBg: 'bg-rose-500/10' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500', lightBg: 'bg-blue-500/10' },
    emerald: { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500', lightBg: 'bg-emerald-500/10' },
    amber: { bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500', lightBg: 'bg-amber-500/10' }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col md:flex-row gap-6">
      
      {/* 🔮 Left Column - Interactive Image Stage */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Annotated Media Studio</span>
            </h4>
            <p className="text-xs text-slate-400">Click anywhere on the image to drop a clinical feedback pin.</p>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            {media.name}
          </span>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-slate-700/60 bg-slate-950">
          <div
            ref={containerRef}
            onClick={handleImageClick}
            className="relative cursor-crosshair w-full aspect-[4/3] flex items-center justify-center"
          >
            <img
              src={media.url}
              alt={media.name}
              className={`w-full h-full object-cover select-none transition ${isPrivacyMode ? 'blur-md' : ''}`}
              referrerPolicy="no-referrer"
            />
            {/* Absolute overlay elements for existing pins */}
            {pins.map((pin) => {
              const styles = colorStyles[pin.color];
              const isHovered = hoveredPinId === pin.id;
              return (
                <div
                  key={pin.id}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  onMouseEnter={() => setHoveredPinId(pin.id)}
                  onMouseLeave={() => setHoveredPinId(null)}
                  onClick={(e) => e.stopPropagation()} // don't trigger new pin drop
                  className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-lg cursor-pointer border-2 border-white transition-transform ${styles.bg} ${isHovered ? 'scale-125 ring-4 ring-white/20' : 'scale-100'}`}>
                    📌
                  </div>
                  
                  {/* Tooltip on hover */}
                  {isHovered && (
                    <div className="absolute left-1/2 bottom-8 -translate-x-1/2 w-48 bg-slate-950 border border-slate-700 p-2 rounded-lg text-xs text-slate-100 shadow-xl z-50 text-center">
                      <p className="font-semibold text-slate-300 mb-0.5 text-[10px]">PIN {pin.x}%, {pin.y}%</p>
                      <p>{pin.note}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Temporary Placement Marker */}
            {newPinCoords && (
              <div
                style={{ left: `${newPinCoords.x}%`, top: `${newPinCoords.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 animate-bounce z-30 pointer-events-none"
              >
                <div className="w-8 h-8 rounded-full bg-rose-500 border-4 border-white flex items-center justify-center leading-none text-white text-xs font-bold shadow-xl">
                  📍
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Informational Hint */}
        <div className="mt-3 flex items-start gap-2 text-[11px] text-slate-400 bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>Great for mapping client artifacts in Art Therapy, tracing body tension markers in Somatic coaching, or isolating triggers in visual diagram records.</span>
        </div>
      </div>

      {/* 📋 Right Column - Pin Info and Inputs */}
      <div className="w-full md:w-80 shrink-0 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-800 pt-6 md:pt-0 md:pl-6">
        
        {/* Form to log new pin */}
        {newPinCoords ? (
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-4 animate-fadeIn">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Plus className="w-3.5 h-3.5 text-rose-400" />
              <span>Add Pin Annotation</span>
            </h5>
            <div className="text-xs text-slate-400">
              Coordinates selected: <strong className="font-mono text-emerald-400">{newPinCoords.x}%, {newPinCoords.y}%</strong>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300">Pin Theme / Alert Level</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['rose', 'blue', 'emerald', 'amber'] as const).map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewPinColor(color)}
                    className={`py-1 text-[10px] font-medium rounded capitalize border transition ${
                      newPinColor === color 
                        ? `${colorStyles[color].bg} text-slate-950 font-bold border-white` 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300">Observation Notes</label>
              <textarea
                value={newPinNote}
                onChange={(e) => setNewPinNote(e.target.value)}
                placeholder="Describe key finding, client feedback, or trigger area..."
                className="w-full text-xs p-2 bg-slate-900 border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-100 placeholder-slate-500"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNewPinCoords(null)}
                className="flex-1 py-1.5 text-xs font-semibold bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePin}
                disabled={!newPinNote.trim()}
                className="flex-1 py-1.5 text-xs font-semibold bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 disabled:opacity-50"
              >
                Save Pin
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Observations List ({pins.length})
            </h5>
            
            {pins.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 border border-dashed border-slate-800 rounded-xl text-slate-500 bg-slate-950">
                <Pin className="w-8 h-8 mb-2 stroke-1" />
                <p className="text-[11px] text-center">No pins dropped. Click the image to log your first case annotation.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {pins.map((pin) => {
                  const styles = colorStyles[pin.color];
                  const isHovered = hoveredPinId === pin.id;
                  return (
                    <div
                      key={pin.id}
                      onMouseEnter={() => setHoveredPinId(pin.id)}
                      onMouseLeave={() => setHoveredPinId(null)}
                      className={`p-2.5 rounded-xl border text-xs transition flex gap-2.5 items-start justify-between ${
                        isHovered 
                          ? `${styles.lightBg} border-${pin.color}-500/40 bg-${pin.color}-500/5` 
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${styles.bg}`} />
                        <div>
                          <p className="text-slate-100 leading-tight">{pin.note}</p>
                          <span className="text-[10px] font-mono text-slate-500 mt-1 block">X: {pin.x}% | Y: {pin.y}%</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeletePin(pin.id)}
                        className="text-slate-500 hover:text-rose-400 transition p-1"
                        title="Delete marker"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="text-[10px] text-slate-500 font-mono mt-4 pt-3 border-t border-slate-800 text-center">
          Enacted in Sandbox environment · HIPAA aligned
        </div>
      </div>
    </div>
  );
}
