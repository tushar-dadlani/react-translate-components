import React from 'react';
import { useTranslation } from '../hooks/useTranslation';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** The label text to translate */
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
 * Label component that automatically translates its content
 *
 * @example
 * ```tsx
 * <Label htmlFor="email">Email Address</Label>
 * <input id="email" type="email" />
 * ```
 */
export function Label({ children, style, ...props }: LabelProps) {
  const { translated, justTranslated } = useTranslation(children);

  const combinedStyle = {
    ...style,
    ...(justTranslated ? highlightActiveStyle : highlightStyle),
  };

  return <label style={combinedStyle} {...props}>{translated}</label>;
}
