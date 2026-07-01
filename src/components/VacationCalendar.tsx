import { useState } from 'react';
import type { PedidoFerias } from '../types';
import { formatDate, statusLabel } from '../utils/format';

interface VacationCalendarProps {
  pedidos: PedidoFerias[];
  year?: number;
  month?: number;
}

export function VacationCalendar({ pedidos, year, month }: VacationCalendarProps) {
  const now = new Date();
  const [currentYear, setCurrentYear] = useState(year ?? now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(month ?? now.getMonth());

  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const startOffset = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getPedidosForDay = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return pedidos.filter(
      (p) => p.dataInicio <= dateStr && p.dataFim >= dateStr
    );
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button type="button" className="btn btn-sm" onClick={prevMonth}>
          ‹
        </button>
        <h3>
          {monthNames[currentMonth]} {currentYear}
        </h3>
        <button type="button" className="btn btn-sm" onClick={nextMonth}>
          ›
        </button>
      </div>
      <div className="calendar-grid">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
          <div key={d} className="calendar-day-name">
            {d}
          </div>
        ))}
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="calendar-cell empty" />;
          }
          const dayPedidos = getPedidosForDay(day);
          return (
            <div key={day} className="calendar-cell">
              <span className="day-number">{day}</span>
              <div className="day-events">
                {dayPedidos.map((p) => (
                  <span
                    key={p.id}
                    className={`event status-${p.status.toLowerCase()}`}
                    title={`${p.colaboradorNome}: ${formatDate(p.dataInicio)} - ${formatDate(p.dataFim)}`}
                  >
                    {p.colaboradorNome.split(' ')[0]} ({statusLabel(p.status).charAt(0)})
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="calendar-legend">
        <span className="legend-item status-pendente">Pendente</span>
        <span className="legend-item status-aprovado">Aprovado</span>
        <span className="legend-item status-rejeitado">Rejeitado</span>
        <span className="legend-item status-cancelado">Cancelado</span>
      </div>
    </div>
  );
}
