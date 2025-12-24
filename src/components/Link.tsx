import React from 'react';
import { useTranslation } from '../hooks/useTranslation';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The link text to translate */
  children: string;
}

const highlightStyle: React.CSSProperties = {
  transition: 'background-color 0.3s ease-out',
};

const highlightActiveStyle: React.CSSProperties = {
  ...highlightStyle,
  backgroundColor: 'rgba(34, 197, 94, 0.3)',
  borderRadius: '2px',
};

/**
 * Link component that automatically translates its text
 *
 * @example
 * ```tsx
 * <Link href="/about">About Us</Link>
 * <Link href="https://example.com" target="_blank">Visit Site</Link>
 * ```
 */
export function Link({ children, style, ...props }: LinkProps) {
  const { translated, justTranslated } = useTranslation(children);

  const combinedStyle = {
    ...style,
    ...(justTranslated ? highlightActiveStyle : highlightStyle),
  };

  return <a style={combinedStyle} {...props}>{translated}</a>;
}
