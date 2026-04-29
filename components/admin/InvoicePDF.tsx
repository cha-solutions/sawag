import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer'
import { Order } from '@/types'

// Styles
const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontSize: 11,
    fontFamily: 'Helvetica',
    color: '#1a1a2e',
    backgroundColor: '#ffffff',
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 40,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#e2e8f0',
  },
  brand: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#6366f1',
    letterSpacing: 1,
  },
  brandTagline: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 3,
  },
  invoiceTitle: {
    textAlign: 'right',
  },
  invoiceH1: {
    fontSize: 28,
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    letterSpacing: 2,
  },
  invoiceId: {
    fontSize: 9,
    color: '#6366f1',
    marginTop: 4,
    fontFamily: 'Helvetica-Bold',
  },
  invoiceDate: {
    fontSize: 9,
    color: '#94a3b8',
    marginTop: 2,
  },
  // Status badge
  statusBadge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#ede9fe',
    borderRadius: 4,
    alignSelf: 'flex-end',
  },
  statusText: {
    fontSize: 8,
    color: '#6366f1',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  // Info grid
  infoGrid: {
    flexDirection: 'row',
    gap: 32,
    marginBottom: 36,
  },
  infoBlock: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 8,
    color: '#94a3b8',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 11,
    color: '#1e293b',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 2,
  },
  infoSub: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 1,
  },
  // Items table
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  tableRowAlt: {
    backgroundColor: '#fafafa',
  },
  colProduct: { flex: 3 },
  colQty: { flex: 1, textAlign: 'center' },
  colUnit: { flex: 1.5, textAlign: 'right' },
  colTotal: { flex: 1.5, textAlign: 'right' },
  headerText: {
    fontSize: 9,
    color: '#64748b',
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cellText: {
    fontSize: 10,
    color: '#1e293b',
  },
  cellSub: {
    fontSize: 8,
    color: '#94a3b8',
    marginTop: 1,
  },
  // Totals
  totalsBlock: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  totalsTable: {
    width: 220,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  totalLabel: { fontSize: 10, color: '#64748b' },
  totalValue: { fontSize: 10, color: '#1e293b' },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#6366f1',
    borderRadius: 4,
    marginTop: 8,
  },
  grandTotalLabel: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  grandTotalValue: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  // Footer
  footer: {
    marginTop: 48,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 8,
    color: '#94a3b8',
  },
  footerBrand: {
    fontSize: 10,
    color: '#6366f1',
    fontFamily: 'Helvetica-Bold',
  },
  thankYou: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#1e293b',
    textAlign: 'center',
    marginTop: 32,
    marginBottom: 4,
  },
  thankYouSub: {
    fontSize: 9,
    color: '#94a3b8',
    textAlign: 'center',
  }
})

interface Props {
  order: Order
}

export function InvoicePDF({ order }: Props) {
  const items = order.order_items || []
  const shipping = 0 // Free shipping for now
  const subtotal = items.reduce((s, i) => s + i.subtotal, 0) || order.total

  return (
    <Document
      title={`Invoice #${order.id.slice(0, 8).toUpperCase()}`}
      author="N'Junior"
      subject={`Order invoice for ${order.full_name}`}
    >
      <Page size="A4" style={styles.page}>
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>N'JUNIOR</Text>
            <Text style={styles.brandTagline}>njunior.dz • Premium Childrenswear</Text>
          </View>
          <View style={styles.invoiceTitle}>
            <Text style={styles.invoiceH1}>INVOICE</Text>
            <Text style={styles.invoiceId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
            <Text style={styles.invoiceDate}>
              {new Date(order.created_at).toLocaleDateString('en-GB', {
                year: 'numeric', month: 'long', day: 'numeric'
              })}
            </Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{order.status}</Text>
            </View>
          </View>
        </View>

        {/* BILL TO / SHIP TO */}
        <View style={styles.infoGrid}>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Billed To</Text>
            <Text style={styles.infoValue}>{order.full_name}</Text>
            <Text style={styles.infoSub}>{order.phone}</Text>
            <Text style={styles.infoSub}>{order.address}</Text>
            {order.wilaya && <Text style={styles.infoSub}>{order.wilaya}, Algeria</Text>}
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Payment</Text>
            <Text style={styles.infoValue}>{order.payment_method || 'Cash on Delivery'}</Text>
            {order.tracking_number && (
              <>
                <Text style={styles.infoLabel}>Tracking</Text>
                <Text style={styles.infoSub}>{order.tracking_number}</Text>
              </>
            )}
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>From</Text>
            <Text style={styles.infoValue}>N'Junior</Text>
            <Text style={styles.infoSub}>support@njunior.dz</Text>
            <Text style={styles.infoSub}>Algeria</Text>
          </View>
        </View>

        {/* ITEMS TABLE */}
        <View style={styles.tableHeader}>
          <Text style={[styles.headerText, styles.colProduct]}>Product</Text>
          <Text style={[styles.headerText, styles.colQty]}>Qty</Text>
          <Text style={[styles.headerText, styles.colUnit]}>Unit Price</Text>
          <Text style={[styles.headerText, styles.colTotal]}>Total</Text>
        </View>

        {items.length > 0 ? items.map((item, i) => (
          <View key={item.id} style={[styles.tableRow, i % 2 === 1 ? styles.tableRowAlt : {}]}>
            <View style={styles.colProduct}>
              <Text style={styles.cellText}>{item.product?.name_en || `Product #${item.product_id.slice(0, 6)}`}</Text>
              {item.variant && <Text style={styles.cellSub}>Variant: {item.variant.name_en}</Text>}
            </View>
            <Text style={[styles.cellText, styles.colQty]}>{item.quantity}</Text>
            <Text style={[styles.cellText, styles.colUnit]}>{item.unit_price.toLocaleString()} DZD</Text>
            <Text style={[styles.cellText, styles.colTotal]}>{item.subtotal.toLocaleString()} DZD</Text>
          </View>
        )) : (
          <View style={styles.tableRow}>
            <Text style={[styles.cellText, styles.colProduct]}>Order Total</Text>
            <Text style={[styles.cellText, styles.colQty]}>—</Text>
            <Text style={[styles.cellText, styles.colUnit]}>—</Text>
            <Text style={[styles.cellText, styles.colTotal]}>{order.total.toLocaleString()} DZD</Text>
          </View>
        )}

        {/* TOTALS */}
        <View style={styles.totalsBlock}>
          <View style={styles.totalsTable}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{subtotal.toLocaleString()} DZD</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Shipping</Text>
              <Text style={styles.totalValue}>{shipping === 0 ? 'Free' : shipping + ' DZD'}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>Total</Text>
              <Text style={styles.grandTotalValue}>{order.total.toLocaleString()} DZD</Text>
            </View>
          </View>
        </View>

        {/* THANK YOU */}
        <Text style={styles.thankYou}>Thank you for your order!</Text>
        <Text style={styles.thankYouSub}>If you have questions, contact us at support@njunior.dz</Text>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>This invoice was generated automatically.</Text>
          <Text style={styles.footerBrand}>N'JUNIOR — njunior.dz</Text>
        </View>
      </Page>
    </Document>
  )
}
