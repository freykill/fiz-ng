import { Injectable } from '@angular/core';

/** Servicio reutilizable para exportar datos tabulares a CSV (compatible con Excel). */
@Injectable({ providedIn: 'root' })
export class ExportService {
  /**
   * Genera y descarga un CSV. Incluye BOM UTF-8 para que Excel respete los acentos.
   * @param filename nombre del archivo (sin extensión)
   * @param headers encabezados de columna
   * @param rows filas de datos (cada celda string o number)
   */
  downloadCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
    const escapeCell = (cell: string | number): string => {
      const value = String(cell ?? '');
      // Entre comillas si contiene separador, comillas o saltos de línea; las comillas se duplican.
      if (/[",\n;]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    };

    const lines = [headers, ...rows].map((row) => row.map(escapeCell).join(','));
    const csv = '﻿' + lines.join('\r\n'); // BOM + CRLF

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
