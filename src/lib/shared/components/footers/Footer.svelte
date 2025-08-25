<script lang="ts">
  export let showLinks: boolean = true;
</script>

<footer class="bg-gray-50 border-t border-gray-200 py-8 pb-4 mt-auto">
  <div class="max-w-7xl mx-auto px-4">
    {#if showLinks}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div class="footer-section">
          <h3 class="text-base font-semibold text-gray-900 mb-4">Product</h3>
          <a href="/features" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Features</a>
          <a href="/pricing" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Pricing</a>
          <a href="/docs" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Documentation</a>
        </div>
        
        <div class="footer-section">
          <h3 class="text-base font-semibold text-gray-900 mb-4">Company</h3>
          <a href="/about" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">About</a>
          <a href="/contact" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Contact</a>
          <a href="/careers" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Careers</a>
        </div>
        
        <div class="footer-section">
          <h3 class="text-base font-semibold text-gray-900 mb-4">Support</h3>
          <a href="/help" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Help Center</a>
          <a href="/status" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Status</a>
          <a href="/feedback" class="block text-gray-600 mb-2 hover:text-primary-600 transition-colors duration-200 no-underline">Feedback</a>
        </div>
      </div>
    {/if}
    
    <div class="flex flex-col md:flex-row justify-between items-center pt-4 border-t border-gray-200 gap-4">
      <p class="text-gray-600 m-0">&copy; 2024 My App. All rights reserved.</p>
      <div class="flex gap-4">
        <a href="/privacy" class="text-gray-600 text-sm hover:text-primary-600 transition-colors duration-200 no-underline">Privacy Policy</a>
        <a href="/terms" class="text-gray-600 text-sm hover:text-primary-600 transition-colors duration-200 no-underline">Terms of Service</a>
      </div>
    </div>
  </div>
</footer> 