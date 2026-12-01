import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { Icon } from './Icon'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg'

type CommonProps = {
  variant?: Variant
  size?: Size
  icon?: string
  iconRight?: string
  children: ReactNode
  className?: string
}

/** Botón táctil: relieve sólido inferior que se hunde 2 px al pulsar. */
function buttonClasses(variant: Variant, size: Size, className?: string) {
  return cn(
    'inline-flex min-h-11 select-none items-center justify-center gap-2 rounded-lg font-display font-bold transition-[transform,box-shadow,filter,background-color] duration-75',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    size === 'lg' ? 'px-8 py-4 text-headline-sm' : 'px-4 py-2.5 text-label-lg',
    variant === 'primary' &&
      'bg-primary-container text-text-primary shadow-[0_4px_0_var(--color-primary-shadow)] hover:brightness-105 enabled:active:translate-y-1 enabled:active:shadow-none',
    variant === 'secondary' &&
      'bg-surface-card-hover text-text-primary shadow-[0_4px_0_var(--color-surface-container)] hover:brightness-110 enabled:active:translate-y-1 enabled:active:shadow-none',
    variant === 'ghost' &&
      'text-on-surface-variant hover:bg-surface-card-hover hover:text-text-primary',
    className,
  )
}

function Content({ icon, iconRight, children, size }: CommonProps) {
  const iconSize = size === 'lg' ? 'text-[26px]' : 'text-[20px]'
  return (
    <>
      {icon && <Icon name={icon} filled className={iconSize} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} className={iconSize} />}
    </>
  )
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...rest}
    >
      <Content icon={icon} iconRight={iconRight} size={size}>
        {children}
      </Content>
    </button>
  )
}

type ButtonLinkProps = CommonProps & Omit<LinkProps, 'children' | 'className'>

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  children,
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        buttonClasses(variant, size, className),
        'active:translate-y-1 active:shadow-none',
      )}
      {...rest}
    >
      <Content icon={icon} iconRight={iconRight} size={size}>
        {children}
      </Content>
    </Link>
  )
}
