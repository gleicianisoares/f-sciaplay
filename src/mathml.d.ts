import type { HTMLAttributes } from 'react';

// Native MathML presentation elements; no renderer or runtime dependency.
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      math: HTMLAttributes<MathMLElement>;
      mi: HTMLAttributes<MathMLElement>;
      mn: HTMLAttributes<MathMLElement>;
      mo: HTMLAttributes<MathMLElement>;
      mtext: HTMLAttributes<MathMLElement>;
      mrow: HTMLAttributes<MathMLElement>;
      mfrac: HTMLAttributes<MathMLElement>;
      msqrt: HTMLAttributes<MathMLElement>;
      msub: HTMLAttributes<MathMLElement>;
      msup: HTMLAttributes<MathMLElement>;
      msubsup: HTMLAttributes<MathMLElement>;
    }
  }
}