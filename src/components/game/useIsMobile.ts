// Touch device detection, re-checked on resize (a laptop can attach a touch screen).

import { useEffect, useState } from 'react';
import { isTouchDevice } from '../fullscreen';

export function useIsMobile(): boolean {
    const [mobile, setMobile] = useState(isTouchDevice);
    useEffect(() => {
        const check = () => setMobile(isTouchDevice());
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);
    return mobile;
}
