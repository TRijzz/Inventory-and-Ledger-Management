'use client';

// Shared card container. Subtle border, consistent padding, small radius, no gradients.
export default function Card({ children, className = '', ...props }) {
  return (
    <div className={['card', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </div>
  );
}
