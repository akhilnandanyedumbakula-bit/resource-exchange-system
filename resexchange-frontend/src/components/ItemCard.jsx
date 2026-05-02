import React from 'react';
import { MapPin, Clock, MessageSquare, Edit3 } from 'lucide-react';

const ItemCard = ({ item, isOwner, onAction }) => {
  const { title, description, image, status, distance, location } = item;

  return (
    <div className="glass overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-violet-500/20 group">
      {/* Image Section */}
      <div className="relative h-48 overflow-hidden bg-slate-800">
        <img 
          src={image || 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&q=80&w=800'} 
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            status === 'available' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          } backdrop-blur-md`}>
            {status}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6">
        <h3 className="text-xl font-bold mb-2 group-hover:text-violet-400 transition-colors">{title}</h3>
        <p className="text-slate-400 text-sm mb-6 line-clamp-2">{description}</p>

        {/* Location & Meta */}
        {!isOwner && (
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10">
              <MapPin size={14} className="text-violet-400" />
              {distance || 'Nearby'}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10">
              <Clock size={14} className="text-pink-400" />
              Pickup: {location || 'Downtown'}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-auto">
          {isOwner ? (
            <button 
              onClick={() => onAction('edit')}
              className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-2.5 rounded-xl transition-all"
            >
              <Edit3 size={18} /> Edit
            </button>
          ) : (
            <button 
              onClick={() => onAction('borrow')}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
            >
              <MessageSquare size={18} /> Message for Borrow
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemCard;
