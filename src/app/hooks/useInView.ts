'use client';
import { useEffect, useRef, useState } from "react";

function assertThreshold(value: number): asserts value is number {
  if (value < 0.1 || value > 1) {
    throw new RangeError('threshold must be between 0.1 and 1.0');
  }
}

/**
 * Meldet, ob das referenzierte Element im Sichtbereich liegt.
 *
 * @param threshold - Anteil des Elements, der sichtbar sein muss (0.1 bis 1.0).
 * @param once - Wenn true, bleibt der Zustand nach dem ersten Sichtbarwerden
 *               dauerhaft true und die Beobachtung endet. Gedacht für
 *               Einblend-Animationen, die sich nicht wiederholen sollen.
 *               Standard false: Der Zustand folgt der Sichtbarkeit in beide
 *               Richtungen, etwa für Hinweise, die mit dem Element kommen und
 *               gehen sollen.
 */
export function useInView<T extends HTMLElement>(
    threshold: number = 0.1,
    once: boolean = false,
): [React.RefObject<T | null>, boolean] {
    assertThreshold(threshold);

    const ref = useRef<T>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setInView(true);

                // Einmal eingeblendet, eingeblendet bleiben: Ohne das Beenden
                // der Beobachtung würde der nächste Austritt aus dem
                // Sichtbereich den Zustand wieder zurücksetzen.
                if (once) {
                    observer.disconnect();
                }
                return;
            }

            if (!once) {
                setInView(false);
            }
        }, { threshold });

        observer.observe(element);
        return () => observer.disconnect();
    }, [threshold, once]);

    return [ref, inView];
}
