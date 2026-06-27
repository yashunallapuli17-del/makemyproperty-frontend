import React from 'react';

export default function PriceDisplay({ price, originalPrice, size = 'default', unit = '', className = "", inverted = false, hideDiscountBadge = false }) {
  // calculate discount if original price is greater than price (or provide an automatic one if originalPrice missing but we want to simulate it for aesthetic? No, just stick to originalPrice logic.)
  const numericPrice = Number(price);
  const numericOriginal = Number(originalPrice);
  const hasDiscount = !isNaN(numericOriginal) && !isNaN(numericPrice) && numericOriginal > numericPrice;
  const discountPercent = hasDiscount ? Math.round(((numericOriginal - numericPrice) / numericOriginal) * 100) : 0;
  
  const displayPrice = !isNaN(numericPrice) ? numericPrice.toLocaleString() : price;
  const displayOriginal = !isNaN(numericOriginal) ? numericOriginal.toLocaleString() : originalPrice;
  
  // Size classes
  // Size classes
  const sizeClasses = {
    xs: 'text-sm',
    sm: 'text-lg',
    default: 'text-2xl',
    lg: 'text-3xl md:text-4xl',
    xl: 'text-4xl md:text-5xl'
  };

  // Color classes
  const baseColor = inverted ? 'text-white' : 'text-neutral-900';
  const offerColor = inverted ? 'text-red-100' : 'text-[#cd1927]';
  const activeColor = hasDiscount ? offerColor : baseColor;
  const inactiveColor = inverted ? 'text-white/60' : 'text-neutral-400';

  return (
    <div className={`flex flex-col ${className}`}>
        {hasDiscount && (
            <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-bold ${inactiveColor} line-through decoration-2`}>
                   ₹{displayOriginal}
                </span>
                {!hideDiscountBadge && (
                  <span className="bg-[#cd1927] text-white text-[10px] sm:text-xs font-black px-1.5 py-0.5 rounded tracking-wide">
                    {discountPercent}% OFF
                  </span>
                )}
            </div>
        )}
        <div className="flex items-baseline gap-1">
            <span className={`${sizeClasses[size]} font-black ${activeColor} tracking-tight flex items-start gap-0.5`}>
               <span className={`${size === 'xs' || size === 'sm' ? 'text-[0.65em]' : 'text-[0.55em]'} font-sans font-bold mt-[0.25em] opacity-80 uppercase`}>₹</span>
               <span>{displayPrice}</span>
            </span>
            {unit && <span className={`text-sm font-bold ${activeColor} opacity-70 ml-1`}>/{unit}</span>}
        </div>
    </div>
  );
}
