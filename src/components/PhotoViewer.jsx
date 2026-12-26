import { useRef, useState } from 'react';
import Icon from './Icons.jsx';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export default function PhotoViewer({ frames, components, selectedId, onSelect }) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(-8);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pitch, setPitch] = useState(4);
  const velocity = useRef({ x: 0, y: 0 });
  const lastMove = useRef(null);
  const inertiaFrame = useRef(0);
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const stageRef = useRef(null);
  const frame = frames[frameIndex];

  const zoomBy = (amount) => setScale((value) => clamp(Number((value + amount).toFixed(2)), 1, 4.2));
  const reset = () => { setScale(1); setRotation(-8); setPitch(4); setOffset({ x: 0, y: 0 }); setFrameIndex(0); };

  const onPointerDown = (event) => {
    if (event.target.closest('.component-pin')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) {
      cancelAnimationFrame(inertiaFrame.current);
      lastMove.current = { x: event.clientX, y: event.clientY, t: performance.now() };
      gesture.current = { type: 'single', x: event.clientX, y: event.clientY, scale, rotation, offset, frameIndex, moved: false };
    } else if (pointers.current.size === 2) {
      const points = [...pointers.current.values()];
      gesture.current = { type: 'pinch', distance: distance(points[0], points[1]), scale };
    }
  };

  const onPointerMove = (event) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const activeGesture = gesture.current;
    if (!activeGesture) return;
    if (pointers.current.size >= 2 && activeGesture.type === 'pinch') {
      const points = [...pointers.current.values()];
      setScale(clamp(activeGesture.scale * distance(points[0], points[1]) / (activeGesture.distance || 1), 1, 4.2));
      return;
    }
    if (pointers.current.size !== 1 || activeGesture.type !== 'single') return;
    const dx = event.clientX - activeGesture.x;
    const dy = event.clientY - activeGesture.y;
    const now = performance.now();
    if (lastMove.current) {
      const elapsed = Math.max(1, now - lastMove.current.t);
      velocity.current = { x: (event.clientX - lastMove.current.x) / elapsed, y: (event.clientY - lastMove.current.y) / elapsed };
    }
    lastMove.current = { x: event.clientX, y: event.clientY, t: now };
    if (Math.abs(dx) + Math.abs(dy) > 5) activeGesture.moved = true;
    if (frames.length > 1 && activeGesture.scale <= 1.04) {
      const stepWidth = (stageRef.current?.clientWidth ?? 360) / frames.length;
      const frameSteps = Math.round(dx / stepWidth);
      setFrameIndex(((activeGesture.frameIndex - frameSteps) % frames.length + frames.length) % frames.length);
    } else if (activeGesture.scale > 1.04) setOffset({ x: activeGesture.offset.x + dx, y: activeGesture.offset.y + dy });
    else { setRotation(activeGesture.rotation + dx * 0.42); setPitch(clamp(pitch - dy * 0.24, -18, 18)); }
  };

  const onPointerUp = () => {
    pointers.current.clear(); gesture.current = null; lastMove.current = null;
    if (scale <= 1.04 && frames.length === 1) {
      let vx = velocity.current.x * 0.42; let vy = velocity.current.y * 0.18;
      const coast = () => {
        if (Math.abs(vx) < 0.015 && Math.abs(vy) < 0.015) return;
        setRotation((value) => value + vx * 16); setPitch((value) => clamp(value - vy * 16, -18, 18));
        vx *= 0.94; vy *= 0.9; inertiaFrame.current = requestAnimationFrame(coast);
      };
      inertiaFrame.current = requestAnimationFrame(coast);
    }
  };
  const onWheel = (event) => { event.preventDefault(); zoomBy(event.deltaY < 0 ? 0.12 : -0.12); };

  return <section className="viewer-wrap" aria-label="Интерактивный просмотр фотографий прибора">
    <div ref={stageRef} className={`viewer-stage ${scale > 1.04 ? 'is-zoomed' : ''}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel}>
      <div className="photo-plane" style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0) rotateY(${rotation}deg) rotateX(${pitch}deg) scale(${scale})` }}>
        <div className="board-face board-front"><img className="board-photo" src={frame.src} alt={frame.alt} draggable="false" />
          {components.map((component) => <button key={component.id} type="button" className={`component-pin ${selectedId === component.id ? 'is-selected' : ''}`} style={{ left: `${component.x}%`, top: `${component.y}%` }} aria-label={`Открыть информацию: ${component.name}`} aria-pressed={selectedId === component.id} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onSelect(component.id); }}><span /></button>)}
        </div>
        <div className="board-face board-back" aria-hidden="true"><img className="board-photo" src={frame.backSrc} alt="" draggable="false" /></div>
      </div>
      <div className="viewer-index"><span className="live-dot" /> Фото платы <span className="index-divider" /> {String(frameIndex + 1).padStart(2, '0')} / {String(frames.length).padStart(2, '0')}</div>
      {rotation !== -8 && <div className="rotation-readout">{Math.round(((rotation % 360) + 360) % 360)}°</div>}
    </div>
    <div className="viewer-bottom"><div className="viewer-hint"><span className="hint-gesture"><span /></span><span><b>Вращайте фотографию</b><small>Потяните пальцем или мышью · касание точки откроет компонент</small></span></div>
      <div className="viewer-controls" aria-label="Управление просмотром">
        <button type="button" className="control-button" onClick={() => setRotation((v) => v - 15)} aria-label="Повернуть влево" title="Повернуть влево"><Icon name="rotateLeft" /></button>
        <button type="button" className="control-button" onClick={() => zoomBy(-0.2)} aria-label="Уменьшить" title="Уменьшить"><Icon name="minus" /></button><span className="zoom-label">{Math.round(scale * 100)}%</span>
        <button type="button" className="control-button" onClick={() => zoomBy(0.2)} aria-label="Увеличить" title="Увеличить"><Icon name="plus" /></button>
        <button type="button" className="control-button" onClick={() => setRotation((v) => v + 15)} aria-label="Повернуть вправо" title="Повернуть вправо"><Icon name="rotateRight" /></button>
        <button type="button" className="control-button" onClick={() => setRotation((v) => v + 180)} aria-label="Показать обратную сторону платы" title="Перевернуть плату">180°</button>
        <button type="button" className="control-button control-reset" onClick={reset} aria-label="Сбросить просмотр" title="Сбросить просмотр"><Icon name="reset" /></button>
      </div>
    </div>
  </section>;
}
