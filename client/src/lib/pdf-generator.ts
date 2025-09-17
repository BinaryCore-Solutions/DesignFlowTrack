import type { Invoice, Client, Project } from "@shared/schema";

// Since jsPDF is not available in the current package.json, we'll create a placeholder
// implementation that shows the structure. In a real implementation, you would install jsPDF:
// npm install jspdf

interface InvoiceItem {
  description: string;
  hours: number;
  rate: number;
  amount: number;
}

export async function generateInvoicePDF(
  invoice: Invoice,
  client?: Client | null,
  project?: Project | null
): Promise<void> {
  try {
    // This is a placeholder implementation
    // In a real implementation, you would use jsPDF like this:
    
    /*
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    // Add company header
    doc.setFontSize(20);
    doc.text('DesignFlow Invoice', 20, 30);
    
    // Add invoice details
    doc.setFontSize(12);
    doc.text(`Invoice #: ${invoice.invoiceNumber}`, 20, 50);
    doc.text(`Date: ${new Date(invoice.createdAt!).toLocaleDateString()}`, 20, 60);
    doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 20, 70);
    
    // Add client information
    if (client) {
      doc.text('Bill To:', 20, 90);
      doc.text(client.name, 20, 100);
      if (client.company) doc.text(client.company, 20, 110);
      if (client.email) doc.text(client.email, 20, 120);
      if (client.address) doc.text(client.address, 20, 130);
    }
    
    // Add project information
    if (project) {
      doc.text(`Project: ${project.name}`, 20, 150);
    }
    
    // Add invoice items
    const items = invoice.items as InvoiceItem[];
    let yPosition = 170;
    
    // Table header
    doc.text('Description', 20, yPosition);
    doc.text('Hours', 100, yPosition);
    doc.text('Rate', 130, yPosition);
    doc.text('Amount', 160, yPosition);
    
    yPosition += 10;
    
    // Table rows
    items.forEach((item) => {
      doc.text(item.description, 20, yPosition);
      doc.text(item.hours.toString(), 100, yPosition);
      doc.text(`$${item.rate.toFixed(2)}`, 130, yPosition);
      doc.text(`$${item.amount.toFixed(2)}`, 160, yPosition);
      yPosition += 10;
    });
    
    // Add total
    yPosition += 10;
    doc.text(`Total: $${Number(invoice.amount).toFixed(2)}`, 160, yPosition);
    
    // Add notes if any
    if (invoice.notes) {
      yPosition += 20;
      doc.text('Notes:', 20, yPosition);
      yPosition += 10;
      doc.text(invoice.notes, 20, yPosition);
    }
    
    // Save the PDF
    doc.save(`invoice-${invoice.invoiceNumber}.pdf`);
    */

    // Fallback implementation for demo purposes
    // Generate a simple text representation and download as a file
    const invoiceText = generateInvoiceText(invoice, client, project);
    
    const blob = new Blob([invoiceText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${invoice.invoiceNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate invoice PDF');
  }
}

function generateInvoiceText(
  invoice: Invoice,
  client?: Client | null,
  project?: Project | null
): string {
  const items = invoice.items as InvoiceItem[];
  
  return `
DESIGNFLOW INVOICE
==================

Invoice #: ${invoice.invoiceNumber}
Date: ${new Date(invoice.createdAt!).toLocaleDateString()}
Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}
Status: ${invoice.status.toUpperCase()}

BILL TO:
--------
${client ? `
${client.name}
${client.company ? client.company : ''}
${client.email}
${client.address || ''}
` : 'Client information not available'}

${project ? `PROJECT: ${project.name}` : ''}

INVOICE ITEMS:
--------------
${items.map(item => 
  `${item.description.padEnd(40)} ${item.hours.toString().padStart(6)}h  $${item.rate.toFixed(2).padStart(8)}/hr  $${item.amount.toFixed(2).padStart(10)}`
).join('\n')}

                                                           _______________
                                                    TOTAL: $${Number(invoice.amount).toFixed(2).padStart(10)}

${invoice.notes ? `
NOTES:
------
${invoice.notes}
` : ''}

Thank you for your business!

---
DesignFlow
Professional Design Services
`;
}

// Helper function to format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

// Helper function to format date
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
