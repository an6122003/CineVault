import { useEffect } from 'react';

/**
 * TVNavigation hook — Only activates on Android TV.
 * Intercepts arrow key events and manages focus between
 * all focusable elements (links, buttons) in a logical order,
 * including elements inside overflow-x scroll containers.
 * Also auto-scrolls containers to keep the focused element visible.
 */
const useTVNavigation = () => {
    useEffect(() => {
        if (!(window as any).isTV) return;

        // Make all interactive elements focusable
        const ensureFocusable = () => {
            const elements = document.querySelectorAll('a[href], button:not([disabled])');
            elements.forEach(el => {
                if (!el.hasAttribute('tabindex')) {
                    el.setAttribute('tabindex', '0');
                }
            });
        };

        // Scroll the focused element into view within its scrollable parent
        const scrollIntoViewInParent = (el: HTMLElement) => {
            let parent = el.parentElement;
            while (parent) {
                const style = window.getComputedStyle(parent);
                if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
                    const parentRect = parent.getBoundingClientRect();
                    const elRect = el.getBoundingClientRect();

                    if (elRect.left < parentRect.left) {
                        parent.scrollBy({ left: elRect.left - parentRect.left - 20, behavior: 'smooth' });
                    } else if (elRect.right > parentRect.right) {
                        parent.scrollBy({ left: elRect.right - parentRect.right + 20, behavior: 'smooth' });
                    }
                    break;
                }
                parent = parent.parentElement;
            }
        };

        // Get all visible, focusable elements sorted by DOM position
        const getFocusableElements = (): HTMLElement[] => {
            ensureFocusable();
            const all = Array.from(
                document.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
            );
            return all.filter(el => {
                const rect = el.getBoundingClientRect();
                const style = window.getComputedStyle(el);
                // Filter out truly hidden elements (display:none, visibility:hidden, zero-size off-screen, or fully transparent)
                if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;

                // Exclude elements with tabindex="-1"
                if (el.getAttribute('tabindex') === '-1') return false;

                if (rect.width === 0 && rect.height === 0) return false;
                return true;
            });
        };

        // Find the best candidate in a given direction relative to the current element
        const findNextFocus = (
            current: HTMLElement,
            direction: 'up' | 'down' | 'left' | 'right'
        ): HTMLElement | null => {
            const elements = getFocusableElements();
            const currentRect = current.getBoundingClientRect();
            const cx = currentRect.left + currentRect.width / 2;
            const cy = currentRect.top + currentRect.height / 2;

            let bestCandidate: HTMLElement | null = null;
            let bestDistance = Infinity;

            for (const el of elements) {
                if (el === current) continue;
                const rect = el.getBoundingClientRect();
                const ex = rect.left + rect.width / 2;
                const ey = rect.top + rect.height / 2;

                const dx = ex - cx;
                const dy = ey - cy;

                let isCandidate = false;
                switch (direction) {
                    case 'left':
                        isCandidate = dx < -5;
                        break;
                    case 'right':
                        isCandidate = dx > 5;
                        break;
                    case 'up':
                        isCandidate = dy < -5;
                        break;
                    case 'down':
                        isCandidate = dy > 5;
                        break;
                }

                if (!isCandidate) continue;

                // Calculate weighted distance: favor the primary axis
                let distance: number;
                if (direction === 'left' || direction === 'right') {
                    // Horizontal movement: strongly penalize vertical offset
                    distance = Math.abs(dx) + Math.abs(dy) * 3;
                } else {
                    // Vertical movement: strongly penalize horizontal offset
                    distance = Math.abs(dy) + Math.abs(dx) * 3;
                }

                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestCandidate = el;
                }
            }

            return bestCandidate;
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key;
            if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) return;

            e.preventDefault();

            const currentFocused = document.activeElement as HTMLElement;
            if (!currentFocused || currentFocused === document.body) {
                // Nothing focused — focus the first focusable element
                const elements = getFocusableElements();
                if (elements.length > 0) {
                    elements[0].focus();
                    scrollIntoViewInParent(elements[0]);
                }
                return;
            }

            const directionMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
                ArrowUp: 'up',
                ArrowDown: 'down',
                ArrowLeft: 'left',
                ArrowRight: 'right'
            };

            const next = findNextFocus(currentFocused, directionMap[key]);
            if (next) {
                // Enforce a strong visual focus state
                currentFocused.classList.remove('tv-focused');
                next.classList.add('tv-focused');

                next.focus();
                scrollIntoViewInParent(next);

                // Also scroll the element into viewport vertically allowing margin
                const rect = next.getBoundingClientRect();
                if (rect.top < 100) {
                    window.scrollBy({ top: rect.top - 150, behavior: 'smooth' });
                } else if (rect.bottom > window.innerHeight - 50) {
                    window.scrollBy({ top: rect.bottom - window.innerHeight + 150, behavior: 'smooth' });
                }
            }
        };

        // Initial setup
        ensureFocusable();

        // Observe DOM changes to ensure new elements are focusable
        const observer = new MutationObserver(() => {
            ensureFocusable();
        });
        observer.observe(document.body, { childList: true, subtree: true });

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            observer.disconnect();
        };
    }, []);
};

export default useTVNavigation;
