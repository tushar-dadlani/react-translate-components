import React from 'react';
import { useTranslation } from '../hooks/useTranslation';

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** The text content to translate */
  children: string;
  /** HTML element to render */
  as?: 'p' | 'span' | 'div';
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
 * Text component that automatically translates its content
 *
 * @example
 * ```tsx
 * <Text>Hello, world!</Text>
 * <Text as="span">Inline text</Text>
 * ```
 */
export function Text({ children, as: Element = 'span', style, ...props }: TextProps) {
  const { translated, justTranslated } = useTranslation(children);

  const combinedStyle = {
    ...style,
    ...(justTranslated ? highlightActiveStyle : highlightStyle),
  };

  return <Element style={combinedStyle} {...props}>{translated}</Element>;
}
