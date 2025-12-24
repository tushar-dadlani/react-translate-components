import React from 'react';
import { useTranslation } from '../hooks/useTranslation';

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** The heading text to translate */
  children: string;
  /** Heading level (h1-h6) */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

const highlightStyle: React.CSSProperties = {
  transition: 'background-color 0.3s ease-out',
};

const highlightActiveStyle: React.CSSProperties = {
  ...highlightStyle,
  backgroundColor: 'rgba(34, 197, 94, 0.3)',
  borderRadius: '4px',
};

/**
 * Heading component that automatically translates its content
 *
 * @example
 * ```tsx
 * <Heading level={1}>Welcome to our site</Heading>
 * <Heading level={2}>About Us</Heading>
 * ```
 */
export function Heading({ children, level = 1, style, ...props }: HeadingProps) {
  const { translated, justTranslated } = useTranslation(children);

  const combinedStyle = {
    ...style,
    ...(justTranslated ? highlightActiveStyle : highlightStyle),
  };

  switch (level) {
    case 1:
      return <h1 style={combinedStyle} {...props}>{translated}</h1>;
    case 2:
      return <h2 style={combinedStyle} {...props}>{translated}</h2>;
    case 3:
      return <h3 style={combinedStyle} {...props}>{translated}</h3>;
    case 4:
      return <h4 style={combinedStyle} {...props}>{translated}</h4>;
    case 5:
      return <h5 style={combinedStyle} {...props}>{translated}</h5>;
    case 6:
      return <h6 style={combinedStyle} {...props}>{translated}</h6>;
    default:
      return <h1 style={combinedStyle} {...props}>{translated}</h1>;
  }
}
