'use client';

// Shared button component.
// variant: 'primary' (yellow accent - main action only), 'secondary' (ghost), 'danger'
// size: 'sm' | 'md'
export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  block = false,
  className = '',
  ...props
}) {
  const classes = ['btn'];
  if (variant === 'secondary') classes.push('btn-ghost');
  if (variant === 'danger') classes.push('btn-danger');
  if (size === 'sm') classes.push('btn-small');
  if (block) classes.push('btn-block');
  if (className) classes.push(className);

  return (
    <button type={type} className={classes.join(' ')} {...props}>
      {children}
    </button>
  );
}
