'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Auditorium = {
  id: string;
  cinema: string;
  city: string;
  hall: string;
  format: string;
  rows: number;
  columns: number;
};

const auditoriums: Auditorium[] = [
  { id: 'sho-imax', cinema: '上海影城 SHO', city: '上海 · 长宁', hall: '千人厅演示图', format: 'IMAX', rows: 11, columns: 14 },
  { id: 'iapm-dolby', cinema: '百丽宫影城 iapm', city: '上海 · 徐汇', hall: '激光厅演示图', format: 'LUXE', rows: 9, columns: 12 },
  { id: 'xintiandi', cinema: 'UME 影城新天地', city: '上海 · 黄浦', hall: '杜比厅演示图', format: 'Dolby', rows: 10, columns: 13 },
  { id: 'joycity', cinema: '寰映影城大融城', city: '上海 · 静安', hall: '巨幕厅演示图', format: 'CINITY', rows: 12, columns: 15 },
];

const rowNames = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function seatScore(row: number, column: number, hall: Auditorium) {
  const idealRow = hall.rows * 0.64;
  const idealColumn = (hall.columns - 1) / 2;
  const rowPenalty = Math.abs(row - idealRow) * 5.2;
  const columnPenalty = Math.abs(column - idealColumn) * 3.6;
  return Math.max(42, Math.round(98 - rowPenalty - columnPenalty));
}

export default function Home() {
  const [hallId, setHallId] = useState(auditoriums[0].id);
  const [view, setView] = useState<'god' | 'seat'>('god');
  const [selected, setSelected] = useState({ row: 6, column: 7 });
  const [query, setQuery] = useState('');
  const [activeResult, setActiveResult] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const hall = auditoriums.find((item) => item.id === hallId) ?? auditoriums[0];
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle
      ? auditoriums.filter((item) => `${item.cinema} ${item.city} ${item.hall} ${item.format}`.toLowerCase().includes(needle))
      : auditoriums;
  }, [query]);
  const score = seatScore(selected.row, selected.column, hall);
  const selectedLabel = `${rowNames[selected.row]}排 ${selected.column + 1}座`;
  const columnCentre = (hall.columns - 1) / 2;
  const horizontalOffset = selected.column - columnCentre;
  const povShift = `${Math.max(-10, Math.min(10, horizontalOffset * -1.4))}%`;
  const povTilt = `${Math.max(-5, Math.min(5, horizontalOffset * 0.65))}deg`;
  const povScale = 0.72 + (1 - selected.row / hall.rows) * 0.34;

  function openSearch() {
    dialogRef.current?.showModal();
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  function chooseHall(next: Auditorium) {
    setHallId(next.id);
    setSelected({ row: Math.floor(next.rows * 0.64), column: Math.floor(next.columns / 2) });
    setQuery('');
    setActiveResult(0);
    dialogRef.current?.close();
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className="cinema-app">
      <header className="topbar">
        <a className="wordmark" href="#simulator" aria-label="座见首页">座<span>见</span></a>
        <button className="search-pill" type="button" onClick={openSearch} aria-label="查找影院，快捷键 Command K">
          <span className="search-pill__icon" aria-hidden="true" />
          <span className="search-pill__label">查找影院、影厅或放映格式</span>
          <kbd>⌘ K</kbd>
        </button>
        <span className="topbar__status">演示数据</span>
      </header>

      <div className="workspace" id="simulator">
        <section className="orientation">
          <h1>先看视野，再买电影票。</h1>
          <p>在同一张影厅图上比较距离、偏角和银幕占比。当前座位图为产品演示，并非影院官方排期或售票数据。</p>
        </section>

        <div className="simulator">
          <section className="stage" aria-label={`${hall.cinema} ${hall.hall} 座位模拟`}>
            <div className="stage__toolbar">
              <div className="view-switch" role="group" aria-label="切换观察视角">
                <button type="button" aria-pressed={view === 'god'} onClick={() => setView('god')}>上帝视角</button>
                <button type="button" aria-pressed={view === 'seat'} onClick={() => setView('seat')}>座位视角</button>
              </div>
              <span className="stage__hint">点击座位 · 比较视野</span>
            </div>

            {view === 'god' ? (
              <div className="god-view">
                <div className="screen-line" aria-hidden="true" />
                <div className="seat-grid" style={{ '--seat-columns': hall.columns } as React.CSSProperties}>
                  {Array.from({ length: hall.rows * hall.columns }, (_, index) => {
                    const row = Math.floor(index / hall.columns);
                    const column = index % hall.columns;
                    const label = `${rowNames[row]}${column + 1}`;
                    const isSelected = selected.row === row && selected.column === column;
                    const isBest = seatScore(row, column, hall) >= 90;
                    return (
                      <button
                        className={`seat${isBest ? ' is-best' : ''}${isSelected ? ' is-selected' : ''}`}
                        type="button"
                        key={label}
                        data-label={column + 1}
                        data-state={isSelected ? 'success' : undefined}
                        aria-label={`${rowNames[row]}排 ${column + 1}座，视野评分 ${seatScore(row, column, hall)}`}
                        aria-pressed={isSelected}
                        onClick={() => setSelected({ row, column })}
                      />
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="seat-view">
                <figure className="pov" style={{ '--pov-shift': povShift, '--pov-tilt': povTilt, '--pov-scale': povScale } as React.CSSProperties}>
                  <div className="pov__screen" role="img" aria-label="从所选座位看到的银幕模拟画面" />
                  <figcaption className="pov__caption">
                    <span>{selectedLabel}</span>
                    <span>水平偏角约 {Math.abs(Math.round(horizontalOffset * 2.4))}°</span>
                  </figcaption>
                </figure>
              </div>
            )}
          </section>

          <aside className="details" aria-live="polite">
            <div className="details__heading">
              <h2>{hall.cinema}</h2>
              <p>{hall.city} · {hall.hall}</p>
            </div>
            <div className="score">
              <strong className="score__number">{score}</strong>
              <div>
                <div className="score__track" aria-label={`视野评分 ${score} 分`}><div className="score__fill" style={{ '--score': `${score}%` } as React.CSSProperties} /></div>
                <span>{score >= 90 ? '推荐区域' : score >= 76 ? '视野均衡' : '建议继续比较'}</span>
              </div>
            </div>
            <dl className="facts">
              <div><dt>当前座位</dt><dd>{selectedLabel}</dd></div>
              <div><dt>放映格式</dt><dd>{hall.format}</dd></div>
              <div><dt>银幕占比</dt><dd>{Math.round(42 + (1 - selected.row / hall.rows) * 34)}%</dd></div>
              <div><dt>水平偏角</dt><dd>{Math.abs(Math.round(horizontalOffset * 2.4))}°</dd></div>
            </dl>
            <div className="legend" aria-label="座位图例">
              <span><i />可选</span>
              <span className="best"><i />推荐</span>
              <span className="selected"><i />当前</span>
            </div>
          </aside>
        </div>
      </div>

      <footer className="foot-stmt">
        <p className="foot-stmt__line">好座位不该靠开票后的临场搜索。</p>
        <div className="foot-stmt__meta"><span className="wordmark">座见</span><span>产品原型 · 影院数据待官方校准</span></div>
      </footer>

      <dialog
        className="cmd"
        ref={dialogRef}
        aria-label="查找影院"
        onClose={() => { setQuery(''); setActiveResult(0); }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveResult((current) => Math.min(current + 1, filtered.length - 1));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveResult((current) => Math.max(current - 1, 0));
          } else if (event.key === 'Enter' && filtered[activeResult]) {
            event.preventDefault();
            chooseHall(filtered[activeResult]);
          }
        }}
      >
        <div className="cmd__search">
          <div className="cmd__field">
            <label htmlFor="cinema-search">影院关键词</label>
            <input
              id="cinema-search"
              ref={searchRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveResult(0);
              }}
              placeholder="例如：上海、IMAX、杜比"
              aria-describedby="cinema-search-help"
            />
            <span className="cmd__helper" id="cinema-search-help">可输入影院、城区或放映格式。</span>
          </div>
          <button className="text-button" type="button" onClick={() => dialogRef.current?.close()}>关闭</button>
        </div>
        <div className="cmd__results" role="listbox" aria-label="影院结果">
          {filtered.length ? filtered.map((item, index) => (
            <button
              className={`cmd__item${index === activeResult ? ' is-active' : ''}`}
              type="button"
              role="option"
              aria-selected={item.id === hall.id}
              key={item.id}
              onMouseEnter={() => setActiveResult(index)}
              onClick={() => chooseHall(item)}
            >
              <span><strong>{item.cinema}</strong><br /><small>{item.city} · {item.hall}</small></span>
              <small>{item.format}</small>
            </button>
          )) : <p className="cmd__empty">没有匹配的演示影厅。试试“上海”或“IMAX”。</p>}
        </div>
      </dialog>
    </main>
  );
}
