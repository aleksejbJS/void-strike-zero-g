import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../../i18n/useTranslation';
import type { TabId } from './builder/builderSlots';
import type { CharacterLook } from './characterArt';
import type { fittingStage, Pictures } from './fitting/stage';
import { LegacyPreview } from './LegacyPreview';
import './fitting/preview.css';

type Stage = Awaited<ReturnType<typeof fittingStage>>;
interface Props {
    look: CharacterLook;
    label: string;
    badge: string;
    tab: TabId;
    onPictures: (pictures: Pictures | null) => void;
}

export const CharacterPreview: React.FC<Props> = ({ look, label, badge, tab, onPictures }) => {
    const { t } = useTranslation();
    const host = useRef<HTMLDivElement>(null);
    const latest = useRef({ look, tab });
    latest.current = { look, tab };
    const [stage, setStage] = useState<Stage | null>(null);
    const [failed, setFailed] = useState(false);
    const [close, setClose] = useState(false);
    const drag = useRef<number | null>(null);
    const id = look.build.body;

    useEffect(() => {
        let cancelled = false;
        let handle: Stage | undefined;
        setStage(null);
        setClose(false);
        setFailed(false);
        onPictures(null);
        if (!id || typeof WebGL2RenderingContext === 'undefined') {
            setFailed(true);
            return;
        }
        async function start() {
            const { fittingStage } = await import('./fitting/stage');
            if (cancelled || !host.current || !id) return;
            handle = await fittingStage(host.current, id, latest.current.look, latest.current.tab);
            if (cancelled) {
                handle.dispose();
                return;
            }
            setStage(handle);
            onPictures({});
        }
        start().catch(error => {
            console.error('Unable to start 3D fitting. Using illustrated preview.', error);
            if (!cancelled) setFailed(true);
        });
        return () => {
            cancelled = true;
            handle?.dispose();
        };
    }, [id, onPictures]);

    useEffect(() => {
        if (!stage) return;
        stage.update(latest.current.look, tab);
        if (tab !== 'jetpack' && tab !== 'body') return;
        const timer = setTimeout(() => {
            try {
                onPictures(stage.pictures());
            } catch (error) {
                console.warn('Unable to render fitting tiles', error);
                onPictures({});
            }
        }, 120);
        return () => clearTimeout(timer);
    }, [stage, tab, onPictures, look.build, look.head, look.torso, look.arms, look.legs, look.jetpack]);

    if (failed) return <LegacyPreview label={label} badge={badge} look={look} />;
    const reset = () => {
        stage?.reset();
        setClose(false);
    };
    return (
        <div className="ap-panel ap-character-preview fitting-panel relative h-[300px] shrink-0 overflow-hidden rounded bg-bay-panel lg:h-[clamp(320px,50vh,520px)] phone:h-auto phone:min-h-0 phone:flex-1 phone:shrink">
            <div className="fitting-light" />
            {!close && (
                <div className="fitting-deck">
                    <div className="hazard-stripes-sm" />
                </div>
            )}
            <div
                ref={host}
                className="fitting-view"
                role="group"
                tabIndex={0}
                aria-label={label + ' · ' + t('cs.rotate')}
                onPointerDown={e => {
                    drag.current = e.clientX;
                    e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onLostPointerCapture={() => {
                    drag.current = null;
                }}
                onPointerMove={e => {
                    if (drag.current === null) return;
                    stage?.rotate((drag.current - e.clientX) * 0.0025);
                    drag.current = e.clientX;
                }}
                onKeyDown={e => {
                    if (e.key === 'Home') reset();
                    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        stage?.rotate(e.key === 'ArrowRight' ? 0.1 : -0.1);
                    }
                }}
            />
            <span className="fitting-count">{badge}</span>
            {!stage && (
                <span role="status" className="fitting-load">
                    {t('cs.loading3d')}
                </span>
            )}
            {stage && (
                <>
                    <span className="fitting-hint">↔ &nbsp;{t('cs.rotate')}</span>
                    <div className="fitting-tools">
                        <button
                            className="ap-button"
                            type="button"
                            onClick={() => {
                                stage.focus(!close);
                                setClose(!close);
                            }}
                            aria-pressed={close}
                            title={t('cs.zoom')}
                            aria-label={t('cs.zoom')}
                        >
                            <svg viewBox="0 0 24 24">
                                <circle cx="10" cy="10" r="6.5" />
                                <path d="m15 15 6 6M7 10h6" />
                                {!close && <path d="M10 7v6" />}
                            </svg>
                        </button>
                        <button
                            className="ap-button"
                            type="button"
                            onClick={reset}
                            title={t('cs.resetView')}
                            aria-label={t('cs.resetView')}
                        >
                            <svg viewBox="0 0 24 24">
                                <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
                            </svg>
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};
