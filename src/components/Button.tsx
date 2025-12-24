import React from 'react';
import { useTranslation } from '../hooks/useTranslation';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The button label text to translate */
  children: string;
}

const highlightStyle: React.CSSProperties = {
  transition: 'box-shadow 0.3s ease-out',
};

const highlightActiveStyle: React.CSSProperties = {
  ...highlightStyle,
  boxShadow: '0 0 0 3px rgba(34, 197, 94, 0.4)',
};

/**
 * Button component that automatically translates its label
 *
 * @example
 * ```tsx
 * <Button onClick={handleSubmit}>Submit Form</Button>
 * <Button type="button" disabled>Loading...</Button>
 * ```
 */
export function Button({ children, style, ...props }: ButtonProps) {
  const { translated, isLoading, justTranslated } = useTranslation(children);

  const combinedStyle = {
    ...style,
    ...(justTranslated ? highlightActiveStyle : highlightStyle),
  };

  return (
    <button style={combinedStyle} {...props} aria-busy={isLoading || undefined}>
      {translated}
    </button>
  );
}
