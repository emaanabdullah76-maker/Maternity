import { jsPDF } from 'jspdf';
import { translateList, translateOption, UI_STRINGS } from '../data/translations';
import { AntenatalFormData, Language } from '../types/antenatal';
import { computeBmi } from '../components/steps/Step7';

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_X = 14;
const MARGIN_TOP = 13;
const MARGIN_BOTTOM = 18;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const MAX_Y = PAGE_HEIGHT - MARGIN_BOTTOM;

const COLOR_PRIMARY: [number, number, number] = [3, 105, 161]; // #0369A1
const COLOR_WHITE: [number, number, number] = [255, 255, 255];
const COLOR_TEXT: [number, number, number] = [15, 23, 42]; // #0F172A
const COLOR_MUTED: [number, number, number] = [71, 85, 105]; // #475569
const COLOR_BORDER: [number, number, number] = [203, 213, 225]; // #CBD5E1
const COLOR_SOFT_BG: [number, number, number] = [248, 250, 252]; // #F8FAFC
const COLOR_SKY_BG: [number, number, number] = [224, 242, 254]; // #E0F2FE
const COLOR_ALERT_BG: [number, number, number] = [254, 242, 242]; // #FEF2F2
const COLOR_ALERT_BORDER: [number, number, number] = [239, 68, 68]; // #EF4444
const COLOR_ALERT_TEXT: [number, number, number] = [153, 27, 27]; // #991B1B

function val(input?: string): string {
  const trimmed = (input ?? '').trim();
  return trimmed || '—';
}

function hasNonLatin1(text: string): boolean {
  return /[^\u0000-\u00FF]/.test(text);
}

function sanitizeFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[/\\:*?"<>|]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'Patient';
}

interface CanvasBlock {
  dataUrl: string;
  widthMm: number;
  heightMm: number;
}

function renderUnicodeCanvas(
  text: string,
  maxWidthMm: number,
  fontSizePt: number,
  color: [number, number, number],
  bgColor: [number, number, number] | null,
  bold: boolean,
  align: 'left' | 'right'
): CanvasBlock | null {
  const scale = 3;
  const pxPerMm = 3.7795275591;
  const widthPx = Math.max(40, Math.round(maxWidthMm * pxPerMm * scale));
  const fontPx = Math.round(fontSizePt * 1.333 * scale);
  const lineHeightPx = Math.round(fontPx * 1.35);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const fontSpec = `${bold ? '700' : '400'} ${fontPx}px "Noto Sans Arabic", "Source Sans 3", sans-serif`;
  ctx.font = fontSpec;

  const words = text.split(/\s+/);
  const wrapped: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= widthPx - 8) {
      current = candidate;
    } else {
      if (current) wrapped.push(current);
      current = word;
    }
  }
  if (current) wrapped.push(current);
  if (wrapped.length === 0) wrapped.push('');

  canvas.width = widthPx;
  canvas.height = Math.max(lineHeightPx + 4, wrapped.length * lineHeightPx + 4);
  const drawCtx = canvas.getContext('2d');
  if (!drawCtx) return null;

  if (bgColor) {
    drawCtx.fillStyle = `rgb(${bgColor[0]}, ${bgColor[1]}, ${bgColor[2]})`;
    drawCtx.fillRect(0, 0, canvas.width, canvas.height);
  }
  drawCtx.font = fontSpec;
  drawCtx.fillStyle = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
  drawCtx.textBaseline = 'top';
  const isRtlText = align === 'right' || /[\u0600-\u06FF]/.test(text);
  drawCtx.direction = isRtlText ? 'rtl' : 'ltr';
  drawCtx.textAlign = align === 'right' ? 'right' : 'left';
  const drawX = align === 'right' ? canvas.width - 2 : 2;

  wrapped.forEach((line, idx) => {
    drawCtx.fillText(line, drawX, idx * lineHeightPx + 2);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthMm: maxWidthMm,
    heightMm: canvas.height / (pxPerMm * scale),
  };
}

export async function exportAntenatalPdf(
  data: AntenatalFormData,
  language: Language = 'en'
): Promise<void> {
  const t = UI_STRINGS[language];
  const isRtl = language === 'ku';

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const paintWhiteBackground = () => {
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');
  };

  paintWhiteBackground();
  let y = MARGIN_TOP;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > MAX_Y) {
      doc.addPage();
      paintWhiteBackground();
      y = MARGIN_TOP;
    }
  };

  const drawText = (
    text: string,
    x: number,
    topY: number,
    maxWidthMm: number,
    fontSizePt: number,
    color: [number, number, number],
    bold = false,
    bgColor: [number, number, number] | null = null,
    forceAlign?: 'left' | 'right'
  ): number => {
    const align = forceAlign ?? (isRtl ? 'right' : 'left');
    if (!hasNonLatin1(text) && !isRtl) {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(fontSizePt);
      doc.setTextColor(...color);
      const lines = doc.splitTextToSize(text, maxWidthMm) as string[];
      const lineHeight = fontSizePt * 0.42;
      lines.forEach((line, idx) => {
        doc.text(line, align === 'right' ? x + maxWidthMm : x, topY + 3 + idx * lineHeight, {
          align,
        });
      });
      return Math.max(lineHeight, lines.length * lineHeight);
    }

    const block = renderUnicodeCanvas(text, maxWidthMm, fontSizePt, color, bgColor, bold, align);
    if (block) {
      doc.addImage(block.dataUrl, 'PNG', x, topY, block.widthMm, block.heightMm);
      return block.heightMm;
    }
    return fontSizePt * 0.45;
  };

  const measureTextBlock = (
    text: string,
    maxWidthMm: number,
    fontSizePt: number,
    color: [number, number, number],
    bold = false,
    bgColor: [number, number, number] | null = null,
    forceAlign?: 'left' | 'right'
  ): { heightMm: number; canvas?: CanvasBlock; lines?: string[] } => {
    const align = forceAlign ?? (isRtl ? 'right' : 'left');
    if (!hasNonLatin1(text) && !isRtl) {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(fontSizePt);
      const lines = doc.splitTextToSize(text, maxWidthMm) as string[];
      return { heightMm: Math.max(1, lines.length) * (fontSizePt * 0.42), lines };
    }
    const block = renderUnicodeCanvas(text, maxWidthMm, fontSizePt, color, bgColor, bold, align);
    return { heightMm: block?.heightMm ?? fontSizePt * 0.45, canvas: block ?? undefined };
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(12);
    const h = drawText(title, MARGIN_X, y, CONTENT_WIDTH, 10.5, COLOR_PRIMARY, true, COLOR_WHITE);
    y += h + 1;
    doc.setDrawColor(...COLOR_PRIMARY);
    doc.setLineWidth(0.35);
    doc.line(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y);
    y += 4;
  };

  const addSectionDivider = () => {
    y += 1.5;
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y);
    y += 4;
  };

  const addFieldGrid = (items: Array<{ label: string; value?: string }>, cols = 2) => {
    const colGap = 4;
    const colWidth = (CONTENT_WIDTH - colGap * (cols - 1)) / cols;

    for (let i = 0; i < items.length; i += cols) {
      const rowItems = items.slice(i, i + cols);
      let maxRowHeight = 0;

      const prepared = rowItems.map((item) => {
        const text = val(item.value);
        const labelMeasure = measureTextBlock(item.label, colWidth, 7.5, COLOR_MUTED, true, COLOR_WHITE);
        const valueMeasure = measureTextBlock(text, colWidth, 9, COLOR_TEXT, false, COLOR_WHITE);
        const cellHeight = labelMeasure.heightMm + 0.6 + valueMeasure.heightMm + 2;
        if (cellHeight > maxRowHeight) maxRowHeight = cellHeight;
        return { label: item.label, text, labelMeasure, valueMeasure };
      });

      ensureSpace(maxRowHeight + 1);
      const rowTopY = y;

      prepared.forEach((cell, cIdx) => {
        const cellX = isRtl
          ? PAGE_WIDTH - MARGIN_X - (cIdx + 1) * colWidth - cIdx * colGap
          : MARGIN_X + cIdx * (colWidth + colGap);

        if (cell.labelMeasure.canvas) {
          doc.addImage(
            cell.labelMeasure.canvas.dataUrl,
            'PNG',
            cellX,
            rowTopY,
            cell.labelMeasure.canvas.widthMm,
            cell.labelMeasure.canvas.heightMm
          );
        } else {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(...COLOR_MUTED);
          doc.text(cell.label, cellX, rowTopY + 2.5);
        }

        const valTopY = rowTopY + cell.labelMeasure.heightMm + 0.6;
        if (cell.valueMeasure.canvas) {
          doc.addImage(
            cell.valueMeasure.canvas.dataUrl,
            'PNG',
            cellX,
            valTopY,
            cell.valueMeasure.canvas.widthMm,
            cell.valueMeasure.canvas.heightMm
          );
        } else if (cell.valueMeasure.lines) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(...COLOR_TEXT);
          cell.valueMeasure.lines.forEach((line, lIdx) => {
            doc.text(line, cellX, valTopY + 3 + lIdx * (9 * 0.42));
          });
        }
      });

      y = rowTopY + maxRowHeight;
    }
  };

  const addFullWidthField = (label: string, value?: string) => {
    const text = val(value);
    const labelMeasure = measureTextBlock(label, CONTENT_WIDTH, 7.5, COLOR_MUTED, true, COLOR_WHITE);
    const valueMeasure = measureTextBlock(text, CONTENT_WIDTH, 9, COLOR_TEXT, false, COLOR_WHITE);
    const estHeight = labelMeasure.heightMm + 0.8 + valueMeasure.heightMm + 2;
    ensureSpace(estHeight);

    if (labelMeasure.canvas) {
      doc.addImage(
        labelMeasure.canvas.dataUrl,
        'PNG',
        MARGIN_X,
        y,
        labelMeasure.canvas.widthMm,
        labelMeasure.canvas.heightMm
      );
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLOR_MUTED);
      doc.text(label, MARGIN_X, y + 2.5);
    }
    y += labelMeasure.heightMm + 0.8;

    if (valueMeasure.canvas) {
      doc.addImage(
        valueMeasure.canvas.dataUrl,
        'PNG',
        MARGIN_X,
        y,
        valueMeasure.canvas.widthMm,
        valueMeasure.canvas.heightMm
      );
      y += valueMeasure.canvas.heightMm + 2;
    } else if (valueMeasure.lines) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_TEXT);
      valueMeasure.lines.forEach((line) => {
        ensureSpace(4.2);
        doc.text(line, MARGIN_X, y + 3);
        y += 9 * 0.42;
      });
      y += 2;
    }
  };

  // --- Institutional Maternity Form Masthead ---
  const univMeasure = measureTextBlock(t.pdfUniversity, CONTENT_WIDTH * 0.65, 8.5, COLOR_SKY_BG, true, COLOR_PRIMARY);
  const clinicMeasure = measureTextBlock(t.pdfClinic, CONTENT_WIDTH * 0.35, 8.5, COLOR_WHITE, true, COLOR_PRIMARY, isRtl ? 'left' : 'right');
  const titleMeasure = measureTextBlock(t.pdfFormTitle, CONTENT_WIDTH - 8, 13, COLOR_WHITE, true, COLOR_PRIMARY);

  const mastheadTopH = Math.max(univMeasure.heightMm, clinicMeasure.heightMm);
  const mastheadH = 4 + mastheadTopH + 2 + titleMeasure.heightMm + 4.5;

  const patientTitle = (data.patientName || '').trim() || t.pdfPatientNotSpec;
  const ancDisplay = `${t.pdfAncNum}: ${val(data.ancNumber)}`;
  const dateDisplay = `${data.encounterDate || '—'}${
    data.encounterTime ? ` · ${data.encounterTime}` : ''
  }`;
  const patNameMeasure = measureTextBlock(patientTitle, CONTENT_WIDTH * 0.58, 11.5, COLOR_TEXT, true, COLOR_SOFT_BG);
  const metaRightMeasure = measureTextBlock(
    `${ancDisplay}  |  ${dateDisplay}`,
    CONTENT_WIDTH * 0.4,
    8.5,
    COLOR_MUTED,
    false,
    COLOR_SOFT_BG,
    isRtl ? 'left' : 'right'
  );
  const patientBarH = 3.5 + Math.max(patNameMeasure.heightMm, metaRightMeasure.heightMm) + 3.5;

  // Draw Ocean Blue Masthead + Patient Info Strip
  doc.setFillColor(...COLOR_PRIMARY);
  doc.setDrawColor(...COLOR_PRIMARY);
  doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, mastheadH, 1.5, 1.5, 'F');

  const topRowY = y + 3.5;
  if (isRtl) {
    if (univMeasure.canvas) {
      doc.addImage(univMeasure.canvas.dataUrl, 'PNG', PAGE_WIDTH - MARGIN_X - 4 - univMeasure.canvas.widthMm, topRowY, univMeasure.canvas.widthMm, univMeasure.canvas.heightMm);
    }
    if (clinicMeasure.canvas) {
      doc.addImage(clinicMeasure.canvas.dataUrl, 'PNG', MARGIN_X + 4, topRowY, clinicMeasure.canvas.widthMm, clinicMeasure.canvas.heightMm);
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(224, 242, 254);
    doc.text(t.pdfUniversity, MARGIN_X + 4, topRowY + 2.5);
    doc.setTextColor(255, 255, 255);
    doc.text(t.pdfClinic, PAGE_WIDTH - MARGIN_X - 4, topRowY + 2.5, { align: 'right' });
  }

  const titleY = topRowY + mastheadTopH + 2;
  if (titleMeasure.canvas) {
    doc.addImage(
      titleMeasure.canvas.dataUrl,
      'PNG',
      MARGIN_X + 4,
      titleY,
      titleMeasure.canvas.widthMm,
      titleMeasure.canvas.heightMm
    );
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text(t.pdfFormTitle, MARGIN_X + 4, titleY + 4);
  }

  y += mastheadH + 1.5;

  // Patient Bar beneath Masthead
  doc.setFillColor(...COLOR_SOFT_BG);
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, patientBarH, 1.2, 1.2, 'FD');

  const patRowY = y + 3.2;
  if (isRtl) {
    if (patNameMeasure.canvas) {
      doc.addImage(patNameMeasure.canvas.dataUrl, 'PNG', PAGE_WIDTH - MARGIN_X - 4 - patNameMeasure.canvas.widthMm, patRowY, patNameMeasure.canvas.widthMm, patNameMeasure.canvas.heightMm);
    }
    if (metaRightMeasure.canvas) {
      doc.addImage(metaRightMeasure.canvas.dataUrl, 'PNG', MARGIN_X + 4, patRowY + 0.5, metaRightMeasure.canvas.widthMm, metaRightMeasure.canvas.heightMm);
    }
  } else {
    if (patNameMeasure.canvas) {
      doc.addImage(patNameMeasure.canvas.dataUrl, 'PNG', MARGIN_X + 4, patRowY, patNameMeasure.canvas.widthMm, patNameMeasure.canvas.heightMm);
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(...COLOR_TEXT);
      doc.text(patientTitle, MARGIN_X + 4, patRowY + 3.6);
    }
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(`${ancDisplay}  |  ${dateDisplay}`, PAGE_WIDTH - MARGIN_X - 4, patRowY + 3.4, {
      align: 'right',
    });
  }

  y += patientBarH + 1.5;

  // --- Students Information Strip right beside Patient Identity ---
  const filledMembers = (data.studentGroupMembers ?? []).map((m) => m.trim()).filter(Boolean);
  const displayMembers = filledMembers.length > 0 ? filledMembers : [''];
  const stuTitleMeasure = measureTextBlock(t.s1Group, CONTENT_WIDTH - 8, 8, COLOR_PRIMARY, true, COLOR_WHITE);
  const stuCols = 4;
  const stuColGap = 4;
  const stuColW = (CONTENT_WIDTH - 8 - stuColGap * (stuCols - 1)) / stuCols;

  const stuRows: Array<
    Array<{
      label: string;
      text: string;
      labelMeasure: ReturnType<typeof measureTextBlock>;
      valueMeasure: ReturnType<typeof measureTextBlock>;
    }>
  > = [];
  let totalStuGridH = 0;
  for (let i = 0; i < displayMembers.length; i += stuCols) {
    const chunk = displayMembers.slice(i, i + stuCols);
    let rowMaxH = 0;
    const prepared = chunk.map((member, offset) => {
      const label = `${t.studentLabel} ${i + offset + 1}`;
      const text = val(member);
      const labelMeasure = measureTextBlock(label, stuColW, 7.2, COLOR_MUTED, true, COLOR_WHITE);
      const valueMeasure = measureTextBlock(text, stuColW, 8.8, COLOR_TEXT, false, COLOR_WHITE);
      const cellH = labelMeasure.heightMm + 0.5 + valueMeasure.heightMm + 1.2;
      if (cellH > rowMaxH) rowMaxH = cellH;
      return { label, text, labelMeasure, valueMeasure };
    });
    stuRows.push(prepared);
    totalStuGridH += rowMaxH;
  }

  const stuBoxH = 2.8 + stuTitleMeasure.heightMm + 1.2 + totalStuGridH + 2;
  doc.setFillColor(...COLOR_WHITE);
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, stuBoxH, 1.2, 1.2, 'FD');

  let stuY = y + 2.6;
  if (stuTitleMeasure.canvas) {
    doc.addImage(
      stuTitleMeasure.canvas.dataUrl,
      'PNG',
      MARGIN_X + 4,
      stuY,
      stuTitleMeasure.canvas.widthMm,
      stuTitleMeasure.canvas.heightMm
    );
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLOR_PRIMARY);
    doc.text(t.s1Group, MARGIN_X + 4, stuY + 2.6);
  }
  stuY += stuTitleMeasure.heightMm + 1.2;

  stuRows.forEach((row) => {
    let rowMaxH = 0;
    row.forEach((cell, cIdx) => {
      const cellH = cell.labelMeasure.heightMm + 0.5 + cell.valueMeasure.heightMm + 1.2;
      if (cellH > rowMaxH) rowMaxH = cellH;
      const cellX = isRtl
        ? PAGE_WIDTH - MARGIN_X - 4 - (cIdx + 1) * stuColW - cIdx * stuColGap
        : MARGIN_X + 4 + cIdx * (stuColW + stuColGap);

      if (cell.labelMeasure.canvas) {
        doc.addImage(
          cell.labelMeasure.canvas.dataUrl,
          'PNG',
          cellX,
          stuY,
          cell.labelMeasure.canvas.widthMm,
          cell.labelMeasure.canvas.heightMm
        );
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(...COLOR_MUTED);
        doc.text(cell.label, cellX, stuY + 2.4);
      }

      const valTopY = stuY + cell.labelMeasure.heightMm + 0.5;
      if (cell.valueMeasure.canvas) {
        doc.addImage(
          cell.valueMeasure.canvas.dataUrl,
          'PNG',
          cellX,
          valTopY,
          cell.valueMeasure.canvas.widthMm,
          cell.valueMeasure.canvas.heightMm
        );
      } else if (cell.valueMeasure.lines) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...COLOR_TEXT);
        cell.valueMeasure.lines.forEach((line, lIdx) => {
          doc.text(line, cellX, valTopY + 2.8 + lIdx * (8.8 * 0.42));
        });
      }
    });
    stuY += rowMaxH;
  });

  y += stuBoxH + 3.5;

  // --- Triage Banner ---
  const hasUrgentTriage = Object.values(data.triage).some((v) => v === 'yes');
  const triageText = hasUrgentTriage ? t.pdfUrgentBanner : t.pdfClearBanner;
  const triageBg = hasUrgentTriage ? COLOR_ALERT_BG : COLOR_SKY_BG;
  const triageTextColor = hasUrgentTriage ? COLOR_ALERT_TEXT : COLOR_PRIMARY;
  const triageBorder = hasUrgentTriage ? COLOR_ALERT_BORDER : COLOR_PRIMARY;
  const triageMeasure = measureTextBlock(triageText, CONTENT_WIDTH - 6, 8.5, triageTextColor, true, triageBg);
  const triageBoxH = triageMeasure.heightMm + 4.5;
  ensureSpace(triageBoxH + 2);

  doc.setFillColor(...triageBg);
  doc.setDrawColor(...triageBorder);
  doc.setLineWidth(hasUrgentTriage ? 0.35 : 0.25);
  doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, triageBoxH, 1.5, 1.5, 'FD');

  if (triageMeasure.canvas) {
    doc.addImage(
      triageMeasure.canvas.dataUrl,
      'PNG',
      MARGIN_X + 3,
      y + 2.2,
      triageMeasure.canvas.widthMm,
      triageMeasure.canvas.heightMm
    );
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...triageTextColor);
    doc.text(triageText, MARGIN_X + 3, y + 5.2);
  }
  y += triageBoxH + 4;

  // --- 1. Identification & Presenting Concern ---
  addSectionHeader(t.pdfSec1);
  addFieldGrid(
    [
      { label: t.ageYears, value: data.patientAge ? `${data.patientAge}` : '' },
      { label: t.dobDmy, value: data.patientDob },
      {
        label: t.educationLevel,
        value: data.educationLevel ? translateOption(data.educationLevel, language) : '',
      },
      { label: t.addressLocality, value: data.patientAddress },
      { label: t.visitReason, value: data.visitReason },
      { label: t.source, value: translateOption(data.visitSource, language) },
      { label: t.onsetDuration, value: data.onsetDuration },
      { label: t.priorCare, value: data.priorCare },
    ],
    4
  );
  addFullWidthField(t.mainConcernLabel, data.mainConcern);
  addSectionDivider();

  // --- 2. Pregnancy Dating & Current Symptoms ---
  addSectionHeader(t.pdfSec2);
  addFieldGrid(
    [
      { label: t.lmpLabel, value: data.lmpDate },
      { label: t.eddLabel, value: data.eddDate },
      {
        label: t.usDateLabel,
        value:
          data.usDate || data.scanWeeks
            ? `${data.usDate || '—'} (${data.scanWeeks || '0'}${isRtl ? ' هـ ' : 'w'}${
                data.scanDays || '0'
              }${isRtl ? ' ڕ' : 'd'})`
            : '',
      },
      {
        label: `${t.datingBasis} / ${t.fetuses}`,
        value: `${translateOption(data.datingBasis, language)} · ${translateOption(
          data.fetuses,
          language
        )}`,
      },
      {
        label: t.pregnancyIntention,
        value: translateOption(data.pregnancyIntention, language),
      },
      { label: t.conception, value: translateOption(data.conception, language) },
      {
        label: t.quickeningLabel,
        value: `${translateOption(data.quickeningFelt, language)}${
          data.quickeningDate ? ` (${data.quickeningDate})` : ''
        }`,
      },
      { label: t.movementNow, value: translateOption(data.movementNow, language) },
    ],
    4
  );
  addFullWidthField(
    t.s2c,
    data.noDangerReported
      ? t.noDangerSign
      : translateList(data.dangerSymptoms, language) || data.otherConcern
  );
  addSectionDivider();

  // --- 3. Past Obstetric & Neonatal History ---
  addSectionHeader(t.pdfSec3);
  const obLine = `${t.cntGravida}: ${data.counters.gravida || '0'} · ${t.cntPara}: ${
    data.counters.para || '0'
  } · ${t.cntTerm}: ${data.counters.term || '0'} · ${t.cntPreterm}: ${
    data.counters.preterm || '0'
  } · ${t.cntAbortions}: ${data.counters.abortions || '0'} · ${t.cntLiving}: ${
    data.counters.living || '0'
  } · ${t.cntCesarean}: ${data.counters.cesarean || '0'} · ${t.transfusionHistory}: ${translateOption(
    data.transfusionHistory,
    language
  )}`;
  addFullWidthField(t.s3a, obLine);

  const filledPregnancies = data.pastPregnancies.filter((p) => p.year || p.outcome);
  filledPregnancies.forEach((p, idx) => {
    const rowText = `#${idx + 1} (${p.year || '—'}): ${p.gestation || '—'}, ${p.outcome || '—'}, ${
      p.sex || '—'
    }, ${p.modeAndPlace || '—'}, ${t.birthWeight}: ${p.birthWeight || '—'} · ${
      t.maternalComplications
    }: ${p.maternalComplications || t.none} · ${t.babyComplications}: ${
      p.babyComplications || '—'
    }`;
    addFullWidthField(`${t.pregnancyNum}${idx + 1}`, rowText);
  });

  if (data.previousRisks.length > 0) {
    addFullWidthField(t.s3c, translateList(data.previousRisks, language));
  }
  addSectionDivider();

  // --- 4. Medical, Allergy, Medication & Surgical History ---
  addSectionHeader(t.pdfSec4);
  addFieldGrid(
    [
      {
        label: t.s4a,
        value: translateList(data.medicalConditions, language) || t.pdfNoneChecked,
      },
      {
        label: t.currentSpecialist,
        value: data.otherMedicalDetails || data.currentSpecialist,
      },
      {
        label: t.s4b,
        value:
          data.allergies
            .filter((a) => a.substance)
            .map((a) => `${a.substance} (${a.reaction || '—'}, ${a.severity || '—'})`)
            .join('; ') || t.pdfNoneRecorded,
      },
      {
        label: t.s4c,
        value:
          data.medications
            .filter((m) => m.name)
            .map((m) => `${m.name} ${m.dose} ${m.route} ${m.frequency}`.trim())
            .join('; ') || t.pdfNoneRecorded,
      },
      {
        label: t.s4d,
        value:
          data.surgeries
            .filter((s) => s.procedure)
            .map((s) => `${s.procedure} (${s.dateYear || '—'})`)
            .join('; ') || t.pdfNoneRecorded,
      },
      {
        label: t.s5b,
        value: translateList(data.familyHistory, language) || t.pdfNoneChecked,
      },
    ],
    2
  );
  addSectionDivider();

  // --- 5. Clinical Assessment & Investigations ---
  addSectionHeader(t.pdfSec5);
  const bmi = computeBmi(data.currentWeight, data.heightCm);
  addFieldGrid(
    [
      { label: t.bpMmhg, value: `${data.bpSystolic || '—'}/${data.bpDiastolic || '—'}` },
      {
        label: `${t.tempC} / ${t.pulseBpm}`,
        value: `${data.temperature || '—'}°C · ${data.pulse || '—'} bpm · ${
          data.respRate || '—'
        }/m · ${data.spo2 || '—'}%`,
      },
      {
        label: `${t.curWeight} / ${t.autoBmi}`,
        value: `${data.currentWeight || '—'} kg · ${data.heightCm || '—'} cm · ${bmi}`,
      },
      {
        label: `${t.fundalHeight} / ${t.fhrBpm}`,
        value: `${data.fundalHeight || '—'} cm · ${data.fhrBpm || '—'} bpm (${translateOption(
          data.fhrMethod,
          language
        )})`,
      },
      {
        label: `${t.fetalLie} / ${t.fetalPres}`,
        value: `${data.fetalLie || '—'} · ${data.fetalPresentation || '—'}`,
      },
      { label: t.fetalEng, value: data.fetalEngagement },
      {
        label: `${t.oedema} / ${t.pallor}`,
        value: `${t.oedema}: ${translateOption(data.oedema, language)} · ${
          t.pallor
        }: ${translateOption(data.pallor, language)}`,
      },
      {
        label: `${t.fetalMovement} / ${t.vaginalLoss}`,
        value: `${translateOption(data.fetalMovementObs, language)} · ${translateOption(
          data.vaginalLoss,
          language
        )}`,
      },
    ],
    4
  );

  const relevantLabs = data.investigations.filter((i) => i.status !== 'N/A' || i.result);
  if (relevantLabs.length > 0) {
    addFieldGrid(
      relevantLabs.map((item) => ({
        label: translateOption(item.label, language),
        value: `[${translateOption(item.status, language)}] ${
          item.result || item.date || t.pdfPending
        }`,
      })),
      3
    );
  }
  addSectionDivider();

  // --- 6. Nursing Care Plan & Counselling ---
  addSectionHeader(t.pdfSec6);
  data.carePlans.forEach((cp, idx) => {
    const careText = [
      `${t.assessmentFindings}: ${cp.assessmentFindings || '—'}`,
      `${t.nursingDiagnosis}: ${t.relatedTo} ${cp.relatedTo || '—'} · ${t.asEvidencedBy} ${
        cp.asEvidencedBy || '—'
      }`,
      `${t.nursingInterventions}: ${cp.interventions.filter(Boolean).join(' | ') || '—'}`,
      `${t.evaluation}: ${cp.evaluation || '—'}`,
    ];

    const titleMeasure = measureTextBlock(
      `${t.carePlanNum}${idx + 1}`,
      CONTENT_WIDTH - 6,
      8.5,
      COLOR_PRIMARY,
      true,
      COLOR_SOFT_BG
    );
    const bodyMeasures = careText.map((line) =>
      measureTextBlock(line, CONTENT_WIDTH - 6, 8.5, COLOR_TEXT, false, COLOR_SOFT_BG)
    );
    const boxHeight =
      4 +
      titleMeasure.heightMm +
      1.5 +
      bodyMeasures.reduce((acc, m) => acc + m.heightMm + 1, 0) +
      2.5;

    ensureSpace(boxHeight + 2);
    doc.setFillColor(...COLOR_SOFT_BG);
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, boxHeight, 1.5, 1.5, 'FD');

    let innerY = y + 3;
    if (titleMeasure.canvas) {
      doc.addImage(
        titleMeasure.canvas.dataUrl,
        'PNG',
        MARGIN_X + 3,
        innerY,
        titleMeasure.canvas.widthMm,
        titleMeasure.canvas.heightMm
      );
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...COLOR_PRIMARY);
      doc.text(`${t.carePlanNum}${idx + 1}`, MARGIN_X + 3, innerY + 2.5);
    }
    innerY += titleMeasure.heightMm + 1.5;

    bodyMeasures.forEach((m) => {
      if (m.canvas) {
        doc.addImage(
          m.canvas.dataUrl,
          'PNG',
          MARGIN_X + 3,
          innerY,
          m.canvas.widthMm,
          m.canvas.heightMm
        );
        innerY += m.heightMm + 1;
      } else if (m.lines) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(...COLOR_TEXT);
        m.lines.forEach((line) => {
          doc.text(line, MARGIN_X + 3, innerY + 2.5);
          innerY += 8.5 * 0.42;
        });
        innerY += 1;
      }
    });

    y += boxHeight + 3;
  });

  addFullWidthField(
    t.s8b,
    translateList(data.counsellingTopics, language) || t.pdfNoneSelected
  );
  addSectionDivider();

  // --- 7. Antenatal Patient History Summary (AI Draft) ---
  const historyText = (data.aiPatientHistory ?? '').trim();
  if (historyText) {
    const historyPrefix = isRtl ? '٧.' : '7.';
    addSectionHeader(`${historyPrefix} ${t.pdfSec7History}`);

    const paragraphs = historyText.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    const boxInnerWidth = CONTENT_WIDTH - 8;

    if (hasNonLatin1(historyText)) {
      paragraphs.forEach((p, pIdx) => {
        const block = renderUnicodeCanvas(p, CONTENT_WIDTH, 9.5, COLOR_TEXT, COLOR_WHITE, false, isRtl ? 'right' : 'left');
        if (block) {
          ensureSpace(block.heightMm + 2);
          doc.addImage(block.dataUrl, 'PNG', MARGIN_X, y, block.widthMm, block.heightMm);
          y += block.heightMm;
        }
        if (pIdx < paragraphs.length - 1) y += 2.5;
      });
      y += 2;
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      const wrappedParagraphs = paragraphs.map(
        (p) => doc.splitTextToSize(p, boxInnerWidth) as string[]
      );

      const lineHeight = 4.5;
      const totalNeeded =
        wrappedParagraphs.reduce((sum, lines) => sum + lines.length * lineHeight + 2.5, 0) + 5;

      if (totalNeeded <= MAX_Y - MARGIN_TOP) {
        ensureSpace(totalNeeded);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...COLOR_PRIMARY);
        doc.setLineWidth(0.35);
        doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, totalNeeded, 1.5, 1.5, 'FD');

        let textY = y + 5.2;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...COLOR_TEXT);

        wrappedParagraphs.forEach((lines, pIdx) => {
          lines.forEach((line) => {
            doc.text(line, MARGIN_X + 4, textY);
            textY += lineHeight;
          });
          if (pIdx < wrappedParagraphs.length - 1) {
            textY += 2.5;
          }
        });

        y += totalNeeded + 4;
      } else {
        wrappedParagraphs.forEach((lines, pIdx) => {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(...COLOR_TEXT);
          lines.forEach((line) => {
            ensureSpace(lineHeight + 1);
            doc.text(line, MARGIN_X, y);
            y += lineHeight;
          });
          if (pIdx < wrappedParagraphs.length - 1) {
            y += 2.5;
          }
        });
        y += 2;
      }
    }

    addSectionDivider();
  }

  // --- Documentation & Sign-Off ---
  const signOffNum = historyText ? (isRtl ? '٨.' : '8.') : isRtl ? '٧.' : '7.';
  addSectionHeader(`${signOffNum} ${t.pdfSecSignOff}`);
  addFieldGrid(
    [
      { label: t.historyTakenBy, value: data.historyTakenBy },
      {
        label: `${t.role} & ${t.signature}`,
        value: `${translateOption(data.takerRole, language)} · ${data.takerSignature}`,
      },
      { label: t.dateTime, value: data.signOffDateTime },
      {
        label: t.supervisingClinician,
        value: `${data.supervisingClinician || '—'} ${
          data.clinicianSignature ? `(${data.clinicianSignature})` : ''
        }`,
      },
    ],
    4
  );

  if (data.additionalNotes?.trim()) {
    addFullWidthField(t.additionalNotes, data.additionalNotes);
  }

  // --- End-of-Report Attribution Footer ---
  ensureSpace(24);
  y += 5;
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y);
  y += 5.5;

  const centerX = PAGE_WIDTH / 2;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('Built with faith, crafted with precision, in service of healing.', centerX, y, {
    align: 'center',
  });
  y += 4.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLOR_TEXT);
  doc.text('Developed by Ab Emaan · College of Engineering', centerX, y, {
    align: 'center',
  });
  y += 4.5;

  const fbLabel = 'Facebook: Ab Emaan';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLOR_PRIMARY);
  const fbWidth = doc.getTextWidth(fbLabel);
  doc.textWithLink(fbLabel, centerX - fbWidth / 2, y, {
    url: 'https://www.facebook.com/share/153thXjanYV/',
  });
  y += 4;

  // --- Add Page Footers across all pages ---
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.2);
    doc.line(MARGIN_X, PAGE_HEIGHT - 12, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 12);

    if (isRtl) {
      const footerLeft = renderUnicodeCanvas(
        `${t.pdfClinic} • ${t.pdfUniversity}`,
        CONTENT_WIDTH * 0.72,
        7.5,
        COLOR_MUTED,
        COLOR_WHITE,
        false,
        'right'
      );
      const footerPage = renderUnicodeCanvas(
        `${t.pdfPage} ${p} ${t.pdfOf} ${totalPages}`,
        CONTENT_WIDTH * 0.25,
        7.5,
        COLOR_MUTED,
        COLOR_WHITE,
        false,
        'left'
      );
      if (footerLeft) {
        doc.addImage(
          footerLeft.dataUrl,
          'PNG',
          PAGE_WIDTH - MARGIN_X - footerLeft.widthMm,
          PAGE_HEIGHT - 10.5,
          footerLeft.widthMm,
          footerLeft.heightMm
        );
      }
      if (footerPage) {
        doc.addImage(
          footerPage.dataUrl,
          'PNG',
          MARGIN_X,
          PAGE_HEIGHT - 10.5,
          footerPage.widthMm,
          footerPage.heightMm
        );
      }
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLOR_MUTED);
      doc.text(`${t.pdfClinic} • ${t.pdfUniversity}`, MARGIN_X, PAGE_HEIGHT - 8);
      doc.text(
        `${t.pdfPage} ${p} ${t.pdfOf} ${totalPages}`,
        PAGE_WIDTH - MARGIN_X,
        PAGE_HEIGHT - 8,
        {
          align: 'right',
        }
      );
    }
  }

  const fileName = `Maternity-Form-${sanitizeFilename(data.patientName || '')}.pdf`;

  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
}
