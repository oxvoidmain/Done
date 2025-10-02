<script lang="ts">
  import { onMount } from 'svelte';
  import { BillingService } from '$lib/services/billing';
  import type { BusinessBilling, PaymentMethod, Invoice, PlanType } from '$lib/shared/models/business';
  import { currentUserId } from '$lib/stores/userStore';

  // Reactive state
  let billing: BusinessBilling | null = null;
  let paymentMethods: PaymentMethod[] = [];
  let invoices: Invoice[] = [];
  let loading = true;
  let error = '';
  let showAddPaymentMethod = false;
  let showPlanSelector = false;

  // Form data
  let newPaymentMethod = {
    type: 'card' as const,
    last4: '',
    brand: '',
    expiryMonth: 0,
    expiryYear: 0,
    isDefault: true
  };

  let selectedPlan: PlanType = 'Free';

  // Get current user's business ID (you'll need to implement this based on your auth system)
  // For now, we'll use a placeholder - you should implement proper business ID retrieval
  $: businessId = $currentUserId ? `business-${$currentUserId}` : '';

  onMount(async () => {
    if (businessId) {
      await loadBillingData();
    }
  });

  async function loadBillingData() {
    try {
      loading = true;
      error = '';

      // Load billing info
      const billingResult = await BillingService.getBusinessBilling(businessId);
      if (billingResult.success && billingResult.data) {
        billing = billingResult.data;
        selectedPlan = billing.planType;
      }

      // Load payment methods
      const paymentMethodsResult = await BillingService.getPaymentMethods(businessId);
      if (paymentMethodsResult.success && paymentMethodsResult.data) {
        paymentMethods = paymentMethodsResult.data;
      }

      // Load invoices
      const invoicesResult = await BillingService.getInvoices(businessId);
      if (invoicesResult.success && invoicesResult.data) {
        invoices = invoicesResult.data;
      }
    } catch (err) {
      error = 'Failed to load billing data';
      console.error('Error loading billing data:', err);
    } finally {
      loading = false;
    }
  }

  async function updatePlan() {
    if (!businessId || !billing) return;

    try {
      const result = await BillingService.updateBillingPlan(businessId, selectedPlan);
      if (result.success && result.data) {
        billing = result.data;
        showPlanSelector = false;
      } else {
        error = result.error || 'Failed to update plan';
      }
    } catch (err) {
      error = 'Failed to update plan';
      console.error('Error updating plan:', err);
    }
  }

  async function addPaymentMethod() {
    if (!businessId) return;

    try {
      const result = await BillingService.addPaymentMethod(businessId, newPaymentMethod);
      if (result.success && result.data) {
        paymentMethods.push(result.data);
        newPaymentMethod = {
          type: 'card',
          last4: '',
          brand: '',
          expiryMonth: 0,
          expiryYear: 0,
          isDefault: true
        };
        showAddPaymentMethod = false;
      } else {
        error = result.error || 'Failed to add payment method';
      }
    } catch (err) {
      error = 'Failed to add payment method';
      console.error('Error adding payment method:', err);
    }
  }

  async function deletePaymentMethod(paymentMethodId: string) {
    if (!businessId) return;

    try {
      const result = await BillingService.deletePaymentMethod(businessId, paymentMethodId);
      if (result.success) {
        paymentMethods = paymentMethods.filter(pm => pm.id !== paymentMethodId);
      } else {
        error = result.error || 'Failed to delete payment method';
      }
    } catch (err) {
      error = 'Failed to delete payment method';
      console.error('Error deleting payment method:', err);
    }
  }

  function formatCurrency(amount: number, currency: string = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount / 100); // Assuming amount is in cents
  }

  function formatDate(date: Date) {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }
</script>

<div class="space-y-6">
  {#if loading}
    <div class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  {:else if error}
    <div class="bg-red-50 border border-red-200 rounded-md p-4">
      <div class="flex">
        <svg class="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">Error</h3>
          <p class="mt-1 text-sm text-red-700">{error}</p>
        </div>
      </div>
    </div>
  {:else}
    <!-- Current Plan Section -->
    <div class="bg-white shadow rounded-lg p-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-medium text-gray-900">Current Plan</h3>
          <p class="text-sm text-gray-500">Manage your subscription plan</p>
        </div>
        <button
          on:click={() => showPlanSelector = !showPlanSelector}
          class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Change Plan
        </button>
      </div>

      {#if billing}
        <div class="mt-4">
          <div class="flex items-center">
            <span class="text-2xl font-bold text-gray-900">{billing.planType}</span>
            <span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {billing.subscriptionStatus === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
              {billing.subscriptionStatus}
            </span>
          </div>
          <p class="text-sm text-gray-500 mt-1">
            Current period: {formatDate(billing.currentPeriodStart)} - {formatDate(billing.currentPeriodEnd)}
          </p>
        </div>
      {/if}

      {#if showPlanSelector}
        <div class="mt-4 border-t pt-4">
          <label for="plan-select" class="block text-sm font-medium text-gray-700">Select Plan</label>
          <select
            id="plan-select"
            bind:value={selectedPlan}
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="Free">Free</option>
            <option value="Pro">Pro</option>
            <option value="Enterprise">Enterprise</option>
          </select>
          <div class="mt-3 flex justify-end space-x-3">
            <button
              on:click={() => showPlanSelector = false}
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              on:click={updatePlan}
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Update Plan
            </button>
          </div>
        </div>
      {/if}
    </div>

    <!-- Payment Methods Section -->
    <div class="bg-white shadow rounded-lg p-6">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-medium text-gray-900">Payment Methods</h3>
          <p class="text-sm text-gray-500">Manage your payment methods</p>
        </div>
        <button
          on:click={() => showAddPaymentMethod = !showAddPaymentMethod}
          class="inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
        <svg class="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Add Payment Method
      </button>
    </div>

      {#if showAddPaymentMethod}
        <div class="mt-4 border-t pt-4">
          <form on:submit|preventDefault={addPaymentMethod} class="space-y-4">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label for="card-type" class="block text-sm font-medium text-gray-700">Card Type</label>
                <select
                  id="card-type"
                  bind:value={newPaymentMethod.type}
                  class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                  <option value="card">Credit Card</option>
                  <option value="bank_account">Bank Account</option>
                  <option value="paypal">PayPal</option>
                </select>
              </div>
              <div>
                <label for="last4" class="block text-sm font-medium text-gray-700">Last 4 Digits</label>
                <input
                  type="text"
                  id="last4"
                  bind:value={newPaymentMethod.last4}
                  maxlength="4"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="1234"
                />
              </div>
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label for="brand" class="block text-sm font-medium text-gray-700">Brand</label>
                <input
                  type="text"
                  id="brand"
                  bind:value={newPaymentMethod.brand}
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Visa"
                />
              </div>
              <div>
                <label for="expiry-month" class="block text-sm font-medium text-gray-700">Expiry Month</label>
                <input
                  type="number"
                  id="expiry-month"
                  bind:value={newPaymentMethod.expiryMonth}
                  min="1"
                  max="12"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
              <div>
                <label for="expiry-year" class="block text-sm font-medium text-gray-700">Expiry Year</label>
                <input
                  type="number"
                  id="expiry-year"
                  bind:value={newPaymentMethod.expiryYear}
                  min="2024"
                  class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
            <div class="flex items-center">
              <input
                id="is-default"
                type="checkbox"
                bind:checked={newPaymentMethod.isDefault}
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label for="is-default" class="ml-2 block text-sm text-gray-900">
                Set as default payment method
              </label>
            </div>
            <div class="flex justify-end space-x-3">
              <button
                type="button"
                on:click={() => showAddPaymentMethod = false}
                class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Add Payment Method
              </button>
            </div>
          </form>
        </div>
      {/if}

      {#if paymentMethods.length > 0}
        <div class="mt-4 space-y-3">
          {#each paymentMethods as paymentMethod}
            <div class="flex items-center justify-between p-3 border border-gray-200 rounded-md">
              <div class="flex items-center">
                <svg class="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <div class="ml-3">
                  <p class="text-sm font-medium text-gray-900">
                    {paymentMethod.brand} •••• {paymentMethod.last4}
                  </p>
                  <p class="text-sm text-gray-500">
                    Expires {paymentMethod.expiryMonth}/{paymentMethod.expiryYear}
                    {#if paymentMethod.isDefault}
                      <span class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        Default
                      </span>
                    {/if}
                  </p>
                </div>
              </div>
              <button
                on:click={() => deletePaymentMethod(paymentMethod.id)}
                class="text-red-600 hover:text-red-900 text-sm font-medium"
              >
                Remove
              </button>
            </div>
          {/each}
        </div>
      {:else}
        <div class="mt-4 text-center py-6">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No payment methods</h3>
          <p class="mt-1 text-sm text-gray-500">Get started by adding a payment method.</p>
        </div>
      {/if}
    </div>

    <!-- Invoices Section -->
    <div class="bg-white shadow rounded-lg p-6">
      <div>
        <h3 class="text-lg font-medium text-gray-900">Invoices</h3>
        <p class="text-sm text-gray-500">View and download your invoices</p>
      </div>

      {#if invoices.length > 0}
        <div class="mt-4 space-y-3">
          {#each invoices as invoice}
            <div class="flex items-center justify-between p-3 border border-gray-200 rounded-md">
              <div>
                <p class="text-sm font-medium text-gray-900">
                  {formatCurrency(invoice.amount, invoice.currency)}
                </p>
                <p class="text-sm text-gray-500">
                  {formatDate(invoice.invoiceDate)} • {invoice.description}
                </p>
              </div>
              <div class="flex items-center space-x-3">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {
                  invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                  invoice.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                  invoice.status === 'void' ? 'bg-red-100 text-red-800' :
                  invoice.status === 'uncollectible' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }">
                  {invoice.status}
                </span>
                {#if invoice.downloadUrl}
                  <a
                    href={invoice.downloadUrl}
                    class="text-blue-600 hover:text-blue-900 text-sm font-medium"
                  >
                    Download
                  </a>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div class="mt-4 text-center py-6">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No invoices</h3>
          <p class="mt-1 text-sm text-gray-500">Invoices will appear here when available.</p>
        </div>
      {/if}
    </div>
  {/if}
</div>
