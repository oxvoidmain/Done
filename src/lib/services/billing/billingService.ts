import type { 
  BusinessBilling, 
  PaymentMethod, 
  Invoice, 
  PlanType,
  BusinessApiResponse 
} from '$lib/shared/models/business';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { db } from '$lib/core/firebase/firebase';

export class BillingService {
  private static readonly BILLING_COLLECTION = 'billing';
  private static readonly INVOICES_COLLECTION = 'invoices';
  private static readonly PAYMENT_METHODS_COLLECTION = 'paymentMethods';

  // Create billing record for a business
  static async createBusinessBilling(
    businessId: string, 
    planType: PlanType = 'Free'
  ): Promise<BusinessApiResponse<BusinessBilling>> {
    try {
      const billingRef = doc(collection(db, 'businesses', businessId, this.BILLING_COLLECTION));
      const now = new Date();
      const periodEnd = new Date(now);
      periodEnd.setMonth(periodEnd.getMonth() + 1); // Default 1 month period

      const billing: BusinessBilling = {
        id: billingRef.id,
        businessId,
        planType,
        invoices: [],
        subscriptionStatus: 'active',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        createdAt: now,
        updatedAt: now
      };

      await setDoc(billingRef, {
        ...billing,
        currentPeriodStart: Timestamp.fromDate(billing.currentPeriodStart),
        currentPeriodEnd: Timestamp.fromDate(billing.currentPeriodEnd),
        createdAt: Timestamp.fromDate(billing.createdAt),
        updatedAt: Timestamp.fromDate(billing.updatedAt)
      });

      return { success: true, data: billing };
    } catch (error) {
      console.error('Error creating business billing:', error);
      return { success: false, error: 'Failed to create business billing' };
    }
  }

  // Get billing information for a business
  static async getBusinessBilling(businessId: string): Promise<BusinessApiResponse<BusinessBilling>> {
    try {
      const billingRef = doc(db, 'businesses', businessId, this.BILLING_COLLECTION, businessId);
      const billingSnap = await getDoc(billingRef);

      if (!billingSnap.exists()) {
        // Create default billing if it doesn't exist
        return await this.createBusinessBilling(businessId);
      }

      const billingData = billingSnap.data();
      const billing: BusinessBilling = {
        id: billingData.id || billingSnap.id,
        businessId: billingData.businessId || businessId,
        planType: billingData.planType || 'Free',
        subscriptionStatus: billingData.subscriptionStatus || 'active',
        paymentMethod: billingData.paymentMethod,
        currentPeriodStart: billingData.currentPeriodStart?.toDate() || new Date(),
        currentPeriodEnd: billingData.currentPeriodEnd?.toDate() || new Date(),
        createdAt: billingData.createdAt?.toDate() || new Date(),
        updatedAt: billingData.updatedAt?.toDate() || new Date(),
        invoices: billingData.invoices || []
      };

      return { success: true, data: billing };
    } catch (error) {
      console.error('Error getting business billing:', error);
      return { success: false, error: 'Failed to get business billing' };
    }
  }

  // Update billing plan
  static async updateBillingPlan(
    businessId: string, 
    planType: PlanType
  ): Promise<BusinessApiResponse<BusinessBilling>> {
    try {
      const billingRef = doc(db, 'businesses', businessId, this.BILLING_COLLECTION, businessId);
      
      await updateDoc(billingRef, {
        planType,
        updatedAt: serverTimestamp()
      });

      // Get updated billing data
      return await this.getBusinessBilling(businessId);
    } catch (error) {
      console.error('Error updating billing plan:', error);
      return { success: false, error: 'Failed to update billing plan' };
    }
  }

  // Add payment method
  static async addPaymentMethod(
    businessId: string, 
    paymentMethod: Omit<PaymentMethod, 'id' | 'createdAt'>
  ): Promise<BusinessApiResponse<PaymentMethod>> {
    try {
      const paymentMethodRef = doc(collection(db, 'businesses', businessId, this.PAYMENT_METHODS_COLLECTION));
      const newPaymentMethod: PaymentMethod = {
        id: paymentMethodRef.id,
        ...paymentMethod,
        createdAt: new Date()
      };

      await setDoc(paymentMethodRef, {
        ...newPaymentMethod,
        createdAt: Timestamp.fromDate(newPaymentMethod.createdAt)
      });

      // Update billing record to reference this payment method
      const billingRef = doc(db, 'businesses', businessId, this.BILLING_COLLECTION, businessId);
      await updateDoc(billingRef, {
        paymentMethod: newPaymentMethod,
        updatedAt: serverTimestamp()
      });

      return { success: true, data: newPaymentMethod };
    } catch (error) {
      console.error('Error adding payment method:', error);
      return { success: false, error: 'Failed to add payment method' };
    }
  }

  // Get payment methods for a business
  static async getPaymentMethods(businessId: string): Promise<BusinessApiResponse<PaymentMethod[]>> {
    try {
      const paymentMethodsRef = collection(db, 'businesses', businessId, this.PAYMENT_METHODS_COLLECTION);
      const paymentMethodsSnap = await getDocs(paymentMethodsRef);

      const paymentMethods: PaymentMethod[] = paymentMethodsSnap.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          createdAt: data.createdAt?.toDate() || new Date()
        } as PaymentMethod;
      });

      return { success: true, data: paymentMethods };
    } catch (error) {
      console.error('Error getting payment methods:', error);
      return { success: false, error: 'Failed to get payment methods' };
    }
  }

  // Create invoice
  static async createInvoice(
    businessId: string, 
    invoiceData: Omit<Invoice, 'id'>
  ): Promise<BusinessApiResponse<Invoice>> {
    try {
      const invoiceRef = doc(collection(db, 'businesses', businessId, this.INVOICES_COLLECTION));
      const invoice: Invoice = {
        id: invoiceRef.id,
        ...invoiceData
      };

      await setDoc(invoiceRef, {
        ...invoice,
        invoiceDate: Timestamp.fromDate(invoice.invoiceDate),
        dueDate: Timestamp.fromDate(invoice.dueDate),
        paidAt: invoice.paidAt ? Timestamp.fromDate(invoice.paidAt) : null
      });

      // Add invoice to billing record
      const billingRef = doc(db, 'businesses', businessId, this.BILLING_COLLECTION, businessId);
      const billingSnap = await getDoc(billingRef);
      
      if (billingSnap.exists()) {
        const billingData = billingSnap.data();
        const invoices = billingData.invoices || [];
        invoices.push(invoice);
        
        await updateDoc(billingRef, {
          invoices,
          updatedAt: serverTimestamp()
        });
      }

      return { success: true, data: invoice };
    } catch (error) {
      console.error('Error creating invoice:', error);
      return { success: false, error: 'Failed to create invoice' };
    }
  }

  // Get invoices for a business
  static async getInvoices(businessId: string): Promise<BusinessApiResponse<Invoice[]>> {
    try {
      const invoicesRef = collection(db, 'businesses', businessId, this.INVOICES_COLLECTION);
      const invoicesQuery = query(invoicesRef, orderBy('invoiceDate', 'desc'));
      const invoicesSnap = await getDocs(invoicesQuery);

      const invoices: Invoice[] = invoicesSnap.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          invoiceDate: data.invoiceDate?.toDate() || new Date(),
          dueDate: data.dueDate?.toDate() || new Date(),
          paidAt: data.paidAt?.toDate() || undefined
        } as Invoice;
      });

      return { success: true, data: invoices };
    } catch (error) {
      console.error('Error getting invoices:', error);
      return { success: false, error: 'Failed to get invoices' };
    }
  }

  // Update invoice status
  static async updateInvoiceStatus(
    businessId: string, 
    invoiceId: string, 
    status: Invoice['status'],
    paidAt?: Date
  ): Promise<BusinessApiResponse<Invoice>> {
    try {
      const invoiceRef = doc(db, 'businesses', businessId, this.INVOICES_COLLECTION, invoiceId);
      
      const updateData: any = { status };
      if (paidAt) {
        updateData.paidAt = Timestamp.fromDate(paidAt);
      }

      await updateDoc(invoiceRef, updateData);

      // Get updated invoice
      const invoiceSnap = await getDoc(invoiceRef);
      if (!invoiceSnap.exists()) {
        return { success: false, error: 'Invoice not found' };
      }

      const data = invoiceSnap.data();
      const invoice: Invoice = {
        ...data,
        invoiceDate: data.invoiceDate?.toDate() || new Date(),
        dueDate: data.dueDate?.toDate() || new Date(),
        paidAt: data.paidAt?.toDate() || undefined
      } as Invoice;

      return { success: true, data: invoice };
    } catch (error) {
      console.error('Error updating invoice status:', error);
      return { success: false, error: 'Failed to update invoice status' };
    }
  }

  // Delete payment method
  static async deletePaymentMethod(
    businessId: string, 
    paymentMethodId: string
  ): Promise<BusinessApiResponse<boolean>> {
    try {
      const paymentMethodRef = doc(db, 'businesses', businessId, this.PAYMENT_METHODS_COLLECTION, paymentMethodId);
      await deleteDoc(paymentMethodRef);

      // Remove from billing record if it was the default
      const billingRef = doc(db, 'businesses', businessId, this.BILLING_COLLECTION, businessId);
      const billingSnap = await getDoc(billingRef);
      
      if (billingSnap.exists()) {
        const billingData = billingSnap.data();
        if (billingData.paymentMethod?.id === paymentMethodId) {
          await updateDoc(billingRef, {
            paymentMethod: null,
            updatedAt: serverTimestamp()
          });
        }
      }

      return { success: true, data: true };
    } catch (error) {
      console.error('Error deleting payment method:', error);
      return { success: false, error: 'Failed to delete payment method' };
    }
  }
}
