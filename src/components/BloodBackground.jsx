import React, { useEffect, useState } from 'react';

/**
 * BLOOD BACKGROUND COMPONENT
 * Creates a premium, ambient background with floating blood cells.
 * Features: Shiny dark gradients and smooth CSS animations.
 */
const BloodBackground = ({ intensity = 'normal' }) => {
    const [cells, setCells] = useState([]);

    // Initialize floating cells with randomized properties for a natural effect
    useEffect(() => {
        const count = intensity === 'low' ? 12 : 25; // Control density
        const initialCells = Array.from({ length: count }).map((_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            size: 20 + Math.random() * 80, // Range of cell sizes
            duration: 15 + Math.random() * 25, // Varying float speeds
            delay: Math.random() * -30, // Start animation at different points
            blur: Math.random() > 0.6 ? 4 : 1, // Depth of field effect
            opacity: Math.random() * 0.4 + 0.05, // Subtle presence
        }));
        setCells(initialCells);
    }, [intensity]);

    return (
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            {/* BASE DARK GRADIENT (Foundational layer of the shiny bloody theme) */}
            <div className="absolute inset-0 bg-[#0a0a0a]"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(153,0,0,0.1),_transparent)]"></div>

            {/* FLOATING BLOOD CELLS (Animated via CSS classes in index.css) */}
            {cells.map((cell) => (
                <div
                    key={cell.id}
                    className="blood-cell absolute"
                    style={{
                        left: cell.left,
                        width: `${cell.size}px`,
                        height: `${cell.size}px`,
                        animationDuration: `${cell.duration}s`,
                        animationDelay: `${cell.delay}s`,
                        filter: `blur(${cell.blur}px)`,
                        opacity: cell.opacity,
                        // Custom styling handled by .blood-cell in globals
                    }}
                />
            ))}

            {/* VIGNETTE OVERLAY (Focuses attention to the center) */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#000000_100%)] opacity-40"></div>
            <div className="absolute inset-0 backdrop-blur-[0.5px]"></div>
        </div>
    );
};

export default BloodBackground;
