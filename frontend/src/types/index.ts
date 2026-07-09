// tipos compartidos entre paginas, calcan los modelos de prisma del backend

export interface BusinessSettings {
  id: number;
  businessName: string;
  cuit: string;
  taxCondition: string;
  pointOfSale: number;
  invoiceType: string;
  environment: string;
}

export interface Client {
  id: number;
  name: string;
  documentType: string;
  documentNumber: string;
  taxCondition: string;
  email?: string | null;
  address?: string | null;
}

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  unitPrice: number;
  ivaPercent: number;
  category?: string | null;
  active: boolean;
}

export interface InvoiceItem {
  id: number;
  quantity: number;
  unitPrice: number;
  ivaPercent: number;
  subtotal: number;
  product: Product;
}

export interface Invoice {
  id: number;
  invoiceNumber: number;
  pointOfSale: number;
  invoiceType: string;
  issueDate: string;
  subtotal: number;
  total: number;
  notes?: string | null;
  simulatedCae: string;
  simulatedCaeDue: string;
  status: string;
  client: Client;
  items: InvoiceItem[];
}

export interface DashboardStats {
  totalInvoices: number;
  totalRevenue: number;
  totalClients: number;
  totalProducts: number;
  latestInvoices: Invoice[];
}
