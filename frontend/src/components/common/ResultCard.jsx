/**
 * ResultCard Component (Common Feature)
 * Handles the display of primary KPI tracking numbers (like "Total CO2").
 * Capable of formatting trends and coloring severity backgrounds natively based on arbitrary thresholds.
 */
import React from 'react';
import Card from '../ui/Card'; // Embeds itself directly into our foundational layer-1 Card element.
import { Leaf } from 'lucide-react';

export default function ResultCard({ title, value, unit, trend, severity = 'low' }) {
  
  // Conditionally applies styles matching standard SaaS threat/confidence colors.
  const getSeverityStyle = () => {
    switch (severity) {
      case 'high': return 'text-red-500 bg-red-500/10';
      case 'medium': return 'text-amber-500 bg-amber-500/10';
      case 'low':
      default:
        return 'text-emerald-500 bg-emerald-500/10';
    }
  };

  return (
    <Card className="flex flex-col space-y-4">
      <div className="flex justify-between items-start">
        <h3 className="text-slate-400 font-medium">{title}</h3>
        {/* Render a color-coded icon mapping purely off component state */}
        <div className={`p-2 rounded-lg ${getSeverityStyle()}`}>
          <Leaf size={20} />
        </div>
      </div>
      <div>
        <div className="flex items-baseline space-x-2">
          {/* Main KPI Figure */}
          <span className="text-4xl font-bold text-slate-100">{value}</span>
          <span className="text-slate-500 font-medium">{unit}</span>
        </div>
        
        {/* Render small numerical trend changes below the main value if the prop is provided */}
        {trend && (
          <p className={`text-sm mt-2 font-medium ${trend < 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend > 0 ? '+' : ''}{trend}% vs last month
          </p>
        )}
      </div>
    </Card>
  );
}
