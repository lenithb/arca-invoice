// generacion del pdf de la factura simulada
// usamos pdfkit porque es liviano y no necesita un navegador headless

import PDFDocument from "pdfkit";
import { PassThrough } from "stream";

interface InvoicePdfData {
  business: {
    businessName: string;
    cuit: string;
    taxCondition: string;
    pointOfSale: number;
    invoiceType: string;
  };
  client: {
    name: string;
    documentType: string;
    documentNumber: string;
    taxCondition: string;
    email?: string | null;
    address?: string | null;
  };
  invoice: {
    invoiceNumber: number;
    issueDate: Date;
    subtotal: number;
    total: number;
    notes?: string | null;
    simulatedCae: string;
    simulatedCaeDue: Date;
  };
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    ivaPercent: number;
    subtotal: number;
  }[];
}

// arma el pdf y devuelve un buffer, asi el endpoint lo puede mandar directo como descarga
export function buildInvoicePdf(data: InvoicePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const stream = new PassThrough();
    const chunks: Buffer[] = [];

    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);

    doc.pipe(stream);

    // encabezado: datos del negocio
    doc.fontSize(18).text(data.business.businessName, { align: "left" });
    doc.fontSize(10).fillColor("#444444");
    doc.text(`CUIT: ${data.business.cuit}`);
    doc.text(`Condicion frente al IVA: ${data.business.taxCondition}`);
    doc.text(`Punto de venta: ${String(data.business.pointOfSale).padStart(4, "0")}`);
    doc.moveDown();

    // titulo de la factura
    doc.fillColor("#000000").fontSize(14).text(
      `${data.business.invoiceType} - Nro ${String(data.invoice.invoiceNumber).padStart(8, "0")}`,
      { align: "left" }
    );
    doc.fontSize(10).fillColor("#444444").text(
      `Fecha de emision: ${data.invoice.issueDate.toLocaleDateString("es-AR")}`
    );
    doc.moveDown();

    // aviso de que esto es simulado, tiene que quedar bien visible
    doc
      .fillColor("#000000")
      .rect(50, doc.y, 495, 30)
      .stroke();
    doc.fontSize(11).text(
      "COMPROBANTE SIMULADO SIN VALIDEZ FISCAL",
      55,
      doc.y - 22,
      { width: 485, align: "center" }
    );
    doc.moveDown(2);

    // datos del cliente
    doc.fillColor("#000000").fontSize(12).text("Datos del cliente");
    doc.fontSize(10).fillColor("#444444");
    doc.text(`Nombre: ${data.client.name}`);
    doc.text(`${data.client.documentType}: ${data.client.documentNumber}`);
    doc.text(`Condicion frente al IVA: ${data.client.taxCondition}`);
    if (data.client.email) doc.text(`Email: ${data.client.email}`);
    if (data.client.address) doc.text(`Direccion: ${data.client.address}`);
    doc.moveDown();

    // tabla de items, la armamos a mano porque pdfkit no trae tablas de fabrica
    doc.fillColor("#000000").fontSize(12).text("Detalle");
    doc.moveDown(0.5);

    const tableTop = doc.y;
    const col = { name: 50, qty: 280, price: 350, iva: 420, subtotal: 480 };

    doc.fontSize(9).fillColor("#000000");
    doc.text("Producto/Servicio", col.name, tableTop);
    doc.text("Cant.", col.qty, tableTop);
    doc.text("Precio", col.price, tableTop);
    doc.text("IVA %", col.iva, tableTop);
    doc.text("Subtotal", col.subtotal, tableTop);

    doc.moveTo(50, tableTop + 15).lineTo(545, tableTop + 15).stroke();

    let rowY = tableTop + 22;
    doc.fillColor("#444444");
    data.items.forEach((item) => {
      doc.text(item.name, col.name, rowY, { width: 220 });
      doc.text(String(item.quantity), col.qty, rowY);
      doc.text(`$${item.unitPrice.toFixed(2)}`, col.price, rowY);
      doc.text(`${item.ivaPercent}%`, col.iva, rowY);
      doc.text(`$${item.subtotal.toFixed(2)}`, col.subtotal, rowY);
      rowY += 20;
    });

    doc.moveTo(50, rowY).lineTo(545, rowY).stroke();
    rowY += 10;

    // totales
    doc.fillColor("#000000").fontSize(10);
    doc.text(`Subtotal: $${data.invoice.subtotal.toFixed(2)}`, col.iva, rowY, { align: "left" });
    rowY += 15;
    doc.fontSize(12).text(`TOTAL: $${data.invoice.total.toFixed(2)}`, col.iva, rowY);
    rowY += 30;

    // notas
    if (data.invoice.notes) {
      doc.fontSize(10).fillColor("#444444").text(`Notas: ${data.invoice.notes}`, 50, rowY, { width: 495 });
      rowY += 30;
    }

    // datos de autorizacion simulada
    doc.fillColor("#000000").fontSize(11).text("Autorizacion simulada", 50, rowY + 10);
    doc.fontSize(10).fillColor("#444444");
    doc.text(`CAE simulado: ${data.invoice.simulatedCae}`, 50, rowY + 28);
    doc.text(
      `Vencimiento CAE simulado: ${data.invoice.simulatedCaeDue.toLocaleDateString("es-AR")}`,
      50,
      rowY + 42
    );

    doc.fontSize(8).fillColor("#888888").text(
      "Este comprobante fue generado en modo simulado por arca-invoice-lab. No representa una factura electronica real ni fue autorizado por ARCA.",
      50,
      rowY + 65,
      { width: 495 }
    );

    doc.end();
  });
}
