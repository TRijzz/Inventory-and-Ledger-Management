'use client';

// Shared button component.
// variant: 'primary' (yellow accent - main action only), 'secondary' (ghost), 'danger'
// size: 'sm' | 'md'
export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  block = false,
  className = '',
  icon: Icon,
  ...props
}) {
  const classes = ['btn'];
  if (variant === 'secondary' || variant === 'ghost') classes.push('btn-ghost');
  if (variant === 'danger') classes.push('btn-danger');
  if (size === 'sm' || size === 'small') classes.push('btn-small');
  if (block) classes.push('btn-block');
  if (className) classes.push(className);

  return (
    <button type={type} className={classes.join(' ')} {...props}>
      {Icon && <Icon size={size === 'sm' || size === 'small' ? 14 : 16} strokeWidth={2.5} />}
      {children}
    </button>
  );
}
