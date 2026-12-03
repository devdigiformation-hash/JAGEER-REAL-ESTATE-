import ExcelJS from "exceljs";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export interface ReportRow {
  category: string;
  reference: string;
  titleOrSubject: string;
  city: string;
  status: string;
  assignedAgent: string;
  createdAt: string;
  detail: string;
}

export interface ReportExportMeta {
  title: string;
  generatedAt: string;
  dateRangeLabel: string;
  totalRows: number;
}

export function buildCsvBuffer(rows: ReportRow[]): Buffer {
  const headers = [
    "Category",
    "Reference",
    "Title / Subject",
    "City",
    "Status",
    "Assigned Advisor",
    "Created Date",
    "Notes / Detail",
  ];
  const escapeCell = (val: string) => {
    const s = String(val ?? "").replace(/"/g, '""');
    return `"${s}"`;
  };
  const lines = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) =>
      [
        r.category,
        r.reference,
        r.titleOrSubject,
        r.city,
        r.status,
        r.assignedAgent,
        r.createdAt,
        r.detail,
      ]
        .map(escapeCell)
        .join(","),
    ),
  ];
  return Buffer.from(lines.join("\r\n"), "utf8");
}

export async function buildXlsxBuffer(
  rows: ReportRow[],
  meta: ReportExportMeta,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Jageer Real Estate — DigiFormation Platform";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Operations Report");
  sheet.addRow(["Jageer Real Estate — Operations Report"]);
  sheet.addRow([`Window: ${meta.dateRangeLabel}`, `Generated: ${meta.generatedAt}`, `Records: ${meta.totalRows}`]);
  sheet.addRow([]);

  const headerRow = sheet.addRow([
    "Category",
    "Reference",
    "Title / Subject",
    "City",
    "Status",
    "Assigned Advisor",
    "Created Date",
    "Notes / Detail",
  ]);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF113222" },
  };

  for (const r of rows) {
    sheet.addRow([
      r.category,
      r.reference,
      r.titleOrSubject,
      r.city,
      r.status,
      r.assignedAgent,
      r.createdAt,
      r.detail,
    ]);
  }

  sheet.columns = [
    { width: 14 },
    { width: 16 },
    { width: 34 },
    { width: 14 },
    { width: 18 },
    { width: 22 },
    { width: 22 },
    { width: 36 },
  ];

  const arrBuf = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrBuf);
}

export function buildPdfBuffer(rows: ReportRow[], meta: ReportExportMeta): Buffer {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  doc.setFillColor(17, 50, 34);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, "F");

  doc.setTextColor(247, 245, 239);
  doc.setFontSize(16);
  doc.text("Jageer Real Estate — Operations & Pipeline Report", 36, 30);
  doc.setFontSize(10);
  doc.setTextColor(224, 190, 125);
  doc.text(
    `Window: ${meta.dateRangeLabel}  |  Total Rows: ${meta.totalRows}  |  Generated: ${meta.generatedAt}`,
    36,
    48,
  );

  autoTable(doc, {
    startY: 80,
    head: [["Category", "Ref", "Title / Subject", "City", "Status", "Advisor", "Date", "Detail"]],
    body: rows.map((r) => [
      r.category,
      r.reference,
      r.titleOrSubject,
      r.city,
      r.status,
      r.assignedAgent,
      r.createdAt.slice(0, 10),
      r.detail,
    ]),
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [17, 50, 34], textColor: [247, 245, 239] },
    alternateRowStyles: { fillColor: [247, 245, 239] },
  });

  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
