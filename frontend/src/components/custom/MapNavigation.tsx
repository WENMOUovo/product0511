import { useState, useCallback, useEffect } from 'react';
import type { Stall } from '../../types';

/** 将自定义平面图放在 frontend/public/maps/ 下，见下方文件名约定 */
function floorPlanCandidates(canteenId: string, floor: number): string[] {
  const ext = ['webp', 'png', 'jpg', 'jpeg'] as const;
  const out: string[] = [];
  for (const e of ext) {
    out.push(`/maps/${canteenId}-f${floor}.${e}`);
  }
  for (const e of ext) {
    out.push(`/maps/${canteenId}.${e}`);
  }
  return out;
}

function campusOverviewCandidates(): string[] {
  const ext = ['webp', 'png', 'jpg', 'jpeg'] as const;
  return ext.map(e => `/maps/campus-overview.${e}`);
}

type ZoneMarker = {
  id: string;
  name: string;
  zone: string;
  x: number;
  y: number;
  color: string;
};

type FloorDef = { floor: number; zones: ZoneMarker[] };

const CANTEEN_LAYOUT: { id: string; name: string; shortLabel: string; mapX: number; mapY: number; floors: FloorDef[] }[] = [
  {
    id: 'canteen-1',
    name: '沁园食堂',
    shortLabel: '一',
    mapX: 18,
    mapY: 22,
    floors: [
      {
        floor: 1,
        zones: [
          { id: 'stall-1', name: '川湘麻辣烫', zone: 'A区', x: 22, y: 32, color: '#e11d48' },
          { id: 'stall-2', name: '山西刀削面', zone: 'B区', x: 50, y: 28, color: '#f472b6' },
          { id: 'stall-3', name: '黄焖鸡米饭', zone: 'C区', x: 78, y: 32, color: '#84cc16' },
          { id: 'stall-6', name: '兰州拉面', zone: 'E区', x: 38, y: 68, color: '#fb923c' },
        ],
      },
      {
        floor: 2,
        zones: [{ id: 'stall-4', name: '粤式煲仔饭', zone: 'D区', x: 52, y: 48, color: '#22c55e' }],
      },
      {
        floor: 3,
        zones: [{ id: 'stall-11', name: '清真麻辣香锅', zone: '三层F区', x: 48, y: 28, color: '#fb7185' }],
      },
    ],
  },
  {
    id: 'canteen-2',
    name: '润园食堂',
    shortLabel: '二',
    mapX: 72,
    mapY: 22,
    floors: [
      {
        floor: 1,
        zones: [{ id: 'stall-12', name: '日式咖喱盖饭', zone: '一层A区', x: 48, y: 40, color: '#f59e0b' }],
      },
      {
        floor: 2,
        zones: [{ id: 'stall-13', name: '凉皮', zone: '二层B区', x: 62, y: 55, color: '#60a5fa' }],
      },
      {
        floor: 3,
        zones: [{ id: 'stall-5', name: '教工专属餐厅', zone: '教工区', x: 50, y: 45, color: '#a855f7' }],
      },
    ],
  },
  {
    id: 'canteen-3',
    name: '泽园食堂',
    shortLabel: '三',
    mapX: 18,
    mapY: 68,
    floors: [
      {
        floor: 1,
        zones: [
          { id: 'stall-7', name: '金陵汤包', zone: '东档', x: 32, y: 48, color: '#f59e0b' },
          { id: 'stall-8', name: '广式肠粉', zone: '西档', x: 68, y: 48, color: '#14b8a6' },
        ],
      },
      {
        floor: 2,
        zones: [{ id: 'stall-14', name: '烤冷面', zone: '二层C区', x: 54, y: 62, color: '#f97316' }],
      },
      {
        floor: 3,
        zones: [{ id: 'stall-15', name: '酸辣粉', zone: '三层D区', x: 44, y: 36, color: '#ef4444' }],
      },
    ],
  },
  {
    id: 'canteen-4',
    name: '澄园食堂',
    shortLabel: '四',
    mapX: 72,
    mapY: 68,
    floors: [
      {
        floor: 1,
        zones: [{ id: 'stall-9', name: '低脂轻食碗', zone: '一层A区', x: 48, y: 42, color: '#10b981' }],
      },
      {
        floor: 2,
        zones: [{ id: 'stall-10', name: '运动场烧烤', zone: '二层露台', x: 52, y: 55, color: '#ef4444' }],
      },
      {
        floor: 3,
        zones: [{ id: 'stall-16', name: '水果捞', zone: '三层E区', x: 62, y: 40, color: '#22c55e' }],
      },
    ],
  },
];

function CampusOverviewWithOptionalImage(props: {
  activeId: string;
  onSelectCanteen: (id: string) => void;
}) {
  const { activeId, onSelectCanteen } = props;
  const urls = campusOverviewCandidates();
  const [uIndex, setUIndex] = useState(0);
  const src = urls[uIndex];
  const showSvg = uIndex >= urls.length;

  const onImgErr = useCallback(() => {
    setUIndex(i => i + 1);
  }, []);

  if (!showSvg) {
    return (
      <div className="rounded-2xl border border-border overflow-hidden bg-muted">
        <img
          src={src}
          alt="校园食堂分布图"
          className="w-full h-auto max-h-[280px] object-contain bg-[#e8f4ec] mx-auto block"
          onError={onImgErr}
        />
        <div className="flex flex-wrap gap-2 p-3 border-t border-border bg-card">
          {CANTEEN_LAYOUT.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCanteen(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeId === c.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return <CampusOverviewSvg activeId={activeId} onSelectCanteen={onSelectCanteen} />;
}

function CampusOverviewSvg(props: {
  activeId: string;
  onSelectCanteen: (id: string) => void;
}) {
  const { activeId, onSelectCanteen } = props;
  return (
    <svg
      viewBox="0 0 400 220"
      className="w-full h-auto max-h-[220px] rounded-2xl border border-border bg-[#e8f4ec]"
      role="img"
      aria-label="校园食堂分布示意图"
    >
      <defs>
        <linearGradient id="road" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d4d4d8" />
          <stop offset="100%" stopColor="#a1a1aa" />
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.15" />
        </filter>
      </defs>
      {/* 中央环路 */}
      <ellipse cx="200" cy="110" rx="150" ry="78" fill="none" stroke="url(#road)" strokeWidth="14" />
      <ellipse cx="200" cy="110" rx="118" ry="52" fill="#f0fdf4" stroke="#86efac" strokeWidth="2" strokeDasharray="6 4" />

      {/* 图书馆示意 */}
      <rect x="175" y="92" width="50" height="36" rx="6" fill="#cbd5e1" opacity="0.85" />
      <text x="200" y="114" textAnchor="middle" className="fill-muted-foreground text-[10px] font-semibold" style={{ fontSize: '11px' }}>
        图书馆
      </text>

      {CANTEEN_LAYOUT.map(c => {
        const active = c.id === activeId;
        return (
          <g key={c.id} filter="url(#shadow)" className="cursor-pointer" onClick={() => onSelectCanteen(c.id)}>
            <rect
              x={c.mapX - 28}
              y={c.mapY - 22}
              width="56"
              height="44"
              rx="10"
              fill={active ? 'var(--primary)' : '#ffffff'}
              stroke={active ? 'var(--primary)' : '#94a3b8'}
              strokeWidth={active ? 3 : 2}
            />
            <text
              x={c.mapX}
              y={c.mapY + 2}
              textAnchor="middle"
              className="pointer-events-none font-bold"
              style={{
                fontSize: '13px',
                fill: active ? 'var(--primary-foreground)' : '#334155',
              }}
            >
              {c.shortLabel}食堂
            </text>
          </g>
        );
      })}

      {/* 图例 */}
      <text x="12" y="208" className="fill-muted-foreground" style={{ fontSize: '10px' }}>
        点击建筑切换食堂 · 示意图非比例
      </text>
    </svg>
  );
}

function FloorPlanWithImage(props: {
  canteenId: string;
  canteenName: string;
  floor: number;
  zones: ZoneMarker[];
  selectedStallId?: string | null;
  hoveredStall: string | null;
  onHover: (id: string | null) => void;
  onSelectStall?: (stallId: string) => void;
}) {
  const {
    canteenId,
    canteenName,
    floor,
    zones,
    selectedStallId,
    hoveredStall,
    onHover,
    onSelectStall,
  } = props;

  const candidates = floorPlanCandidates(canteenId, floor);
  const [cIndex, setCIndex] = useState(0);
  const src = candidates[cIndex];
  const missingFile = cIndex >= candidates.length;

  useEffect(() => {
    setCIndex(0);
  }, [canteenId, floor]);

  const onImgErr = useCallback(() => {
    setCIndex(i => i + 1);
  }, []);

  if (missingFile) {
    return (
      <FloorPlanSvg
        canteenName={canteenName}
        floor={floor}
        zones={zones}
        selectedStallId={selectedStallId}
        hoveredStall={hoveredStall}
        onHover={onHover}
        onSelectStall={onSelectStall}
      />
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-muted/40">
      <div className="relative inline-block max-h-[420px] max-w-full">
        <img
          key={`${canteenId}-${floor}-${cIndex}`}
          src={src}
          alt={`${canteenName} ${floor} 层平面图`}
          className="block max-h-[420px] w-auto max-w-full object-contain"
          onError={onImgErr}
        />
        <div className="absolute inset-0">
          {zones.map(z => {
            const show = hoveredStall === z.id || selectedStallId === z.id;
            return (
              <div
                key={z.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{ left: `${z.x}%`, top: `${z.y}%` }}
                onMouseEnter={() => onHover(z.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onSelectStall?.(z.id)}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') onSelectStall?.(z.id);
                }}
              >
                <div
                  className={`rounded-full border-2 border-white shadow-lg transition-transform hover:scale-110 ${
                    show ? 'scale-110 ring-2 ring-primary' : ''
                  }`}
                  style={{
                    width: show ? 34 : 28,
                    height: show ? 34 : 28,
                    backgroundColor: z.color,
                  }}
                />
                {show && (
                  <div className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-foreground px-2 py-1 text-xs text-background">
                    {z.name}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FloorPlanSvg(props: {
  canteenName: string;
  floor: number;
  zones: ZoneMarker[];
  selectedStallId?: string | null;
  hoveredStall: string | null;
  onHover: (id: string | null) => void;
  onSelectStall?: (stallId: string) => void;
}) {
  const { canteenName, floor, zones, selectedStallId, hoveredStall, onHover, onSelectStall } = props;

  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id="floorTile" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#faf5f0" />
          <path d="M0 8 L8 0" stroke="#e7e2dc" strokeWidth="0.15" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#floorTile)" />

      {/* 外墙轮廓 */}
      <path
        d="M 8 12 L 92 12 L 92 88 L 8 88 Z"
        fill="none"
        stroke="#c4b5a0"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path d="M 8 12 L 8 88 M 92 12 L 92 88" stroke="#a8a29e" strokeWidth="0.5" opacity="0.6" />

      {/* 取餐动线 */}
      <path
        d="M 50 88 Q 50 70 50 55"
        fill="none"
        stroke="#f16588"
        strokeWidth="0.6"
        strokeDasharray="2 1.5"
        opacity="0.7"
      />

      <text x="50" y="9" textAnchor="middle" style={{ fontSize: '3.2px' }} className="fill-muted-foreground font-medium">
        {canteenName} · {floor}F 平面
      </text>

      {/* 档口岛台示意 */}
      <rect x="12" y="22" width="76" height="52" rx="3" fill="#fff7ed" stroke="#fed7aa" strokeWidth="0.35" opacity="0.9" />

      {zones.map(z => {
        const show = hoveredStall === z.id || selectedStallId === z.id;
        return (
          <g key={z.id}>
            <circle
              cx={z.x}
              cy={z.y}
              r={show ? 5.2 : 4.2}
              fill={z.color}
              stroke="#fff"
              strokeWidth="0.6"
              className="cursor-pointer transition-all"
              onMouseEnter={() => onHover(z.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelectStall?.(z.id)}
            />
            {show && (
              <text
                x={z.x}
                y={z.y - 7}
                textAnchor="middle"
                style={{ fontSize: '2.8px' }}
                className="fill-foreground font-semibold"
              >
                {z.name}
              </text>
            )}
          </g>
        );
      })}

      {/* 入口 */}
      <rect x="44" y="86" width="12" height="4" rx="1" fill="#64748b" opacity="0.85" />
      <text x="50" y="97.5" textAnchor="middle" style={{ fontSize: '2.5px' }} className="fill-muted-foreground">
        入口
      </text>
    </svg>
  );
}

interface Props {
  selectedStall?: Stall | null;
  onSelectStall?: (stallId: string) => void;
}

export default function MapNavigation({ selectedStall, onSelectStall }: Props) {
  const [activeCanteen, setActiveCanteen] = useState('canteen-1');
  const [activeFloor, setActiveFloor] = useState(1);
  const [hoveredStall, setHoveredStall] = useState<string | null>(null);

  const canteen = CANTEEN_LAYOUT.find(c => c.id === activeCanteen);
  const floorData = canteen?.floors.find(f => f.floor === activeFloor);
  const allFloors = canteen?.floors.map(f => f.floor) || [];

  const WALKING_STEPS = [
    { step: 1, text: '对照校园总览确认目标食堂方位' },
    { step: 2, text: '进入建筑后查看楼层指引牌' },
    { step: 3, text: '沿取餐动线前往对应区域档口' },
    { step: '✓', text: '到达目标档口，就餐愉快！' },
  ];

  const setCanteenFromOverview = (id: string) => {
    const next = CANTEEN_LAYOUT.find(c => c.id === id);
    setActiveCanteen(id);
    setActiveFloor(next?.floors[0]?.floor ?? 1);
  };

  const zoneInitial = (zone: string) => zone.replace(/[^一-龥A-Za-z0-9]/g, '').slice(0, 1) || '·';

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>
          地图导航
        </h1>
        <p className="text-muted-foreground mt-1">四座食堂校园总览 + 楼层平面图，快速找到档口</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-card rounded-3xl border border-border p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-foreground mb-2">校园食堂分布</h2>
            <CampusOverviewWithOptionalImage activeId={activeCanteen} onSelectCanteen={setCanteenFromOverview} />
          </div>

          <div className="flex flex-wrap gap-2">
            {CANTEEN_LAYOUT.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveCanteen(c.id);
                  setActiveFloor(c.floors[0]?.floor ?? 1);
                }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeCanteen === c.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-card border border-border text-muted-foreground hover:border-primary hover:text-primary'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {allFloors.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {allFloors.map(f => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActiveFloor(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeFloor === f ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:border-primary'
                  }`}
                >
                  {f} 层
                </button>
              ))}
            </div>
          )}

          <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-md">
            <div className="relative bg-muted/30" style={{ height: '420px' }}>
              <FloorPlanWithImage
                canteenId={canteen?.id ?? 'canteen-1'}
                canteenName={canteen?.name ?? ''}
                floor={activeFloor}
                zones={floorData?.zones ?? []}
                selectedStallId={selectedStall?.id}
                hoveredStall={hoveredStall}
                onHover={setHoveredStall}
                onSelectStall={onSelectStall}
              />
              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-background/90 px-3 py-1.5 text-xs text-muted-foreground border border-border shadow-sm">
                <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                当前位置（入口附近）
              </div>
            </div>

            <div className="p-4 border-t border-border">
              <div className="flex flex-wrap gap-3">
                {floorData?.zones.map(zone => (
                  <button
                    key={zone.id}
                    type="button"
                    className="flex items-center gap-2 text-left hover:opacity-80 rounded-lg px-1 py-0.5"
                    onClick={() => onSelectStall?.(zone.id)}
                  >
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: zone.color }} />
                    <span className="text-xs text-muted-foreground">
                      {zone.zone} {zone.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {selectedStall ? (
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <h3 className="font-semibold text-base text-foreground mb-4">🗺️ 导航到: {selectedStall.name}</h3>
              <div className="space-y-3">
                {WALKING_STEPS.map(s => (
                  <div key={String(s.step)} className="flex items-start gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs font-bold ${
                        s.step === '✓' ? 'bg-accent' : 'bg-primary'
                      }`}
                    >
                      {s.step}
                    </div>
                    <p className="text-sm text-foreground">{s.text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-background rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                  </svg>
                  <span className="text-sm font-medium text-foreground">
                    {selectedStall.distanceMeters}m · 步行{Math.ceil((selectedStall.distanceMeters || 0) / 80)}分钟
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <h3 className="font-semibold text-base text-foreground mb-2">📍 点击平面图上的圆点</h3>
              <p className="text-sm text-muted-foreground">或在下方图例中选择档口，查看步行指引</p>
            </div>
          )}

          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
            <h3 className="font-semibold text-base text-foreground mb-3">当前楼层档口</h3>
            <div className="space-y-2">
              {floorData?.zones.map(zone => (
                <button
                  key={zone.id}
                  type="button"
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-background text-left transition-colors border border-transparent hover:border-border"
                  onClick={() => onSelectStall?.(zone.id)}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: zone.color }}
                  >
                    {zoneInitial(zone.zone)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{zone.name}</p>
                    <p className="text-xs text-muted-foreground">{zone.zone}</p>
                  </div>
                  <svg className="w-4 h-4 text-muted-foreground ml-auto shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-primary/5 rounded-2xl border border-primary/20 p-4">
            <h4 className="font-semibold text-sm text-foreground mb-2">💡 导航小贴士</h4>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>• 四座食堂环绕图书馆环路，总览图可快速辨认方位</li>
              <li>• 润园食堂教工餐厅在三楼，注意电梯与楼梯指引</li>
              <li>• 澄园食堂二层露台夜间营业较久，适合运动后就餐</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
