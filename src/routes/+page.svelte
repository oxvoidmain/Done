<script lang="ts">
  import Layout from '$lib/shared/layout/Layout.svelte';
  import Button from '$lib/shared/components/buttons/Button.svelte';
</script>

<Layout title="My Svelte App">
  <div class="text-center space-y-8">
    <div class="space-y-4">
      <h1 class="text-4xl md:text-6xl font-bold text-gray-900">
        Welcome to <span class="text-primary-600">My App</span>
      </h1>
      <p class="text-xl text-gray-600 max-w-2xl mx-auto">
        A modern Svelte application with Tailwind CSS, Firebase, and Stripe integration.
        Built with a scalable architecture and reusable components.
      </p>
    </div>

    <div class="flex flex-col sm:flex-row gap-4 justify-center">
      <Button variant="primary" size="lg">
        Get Started
      </Button>
      <Button variant="outline" size="lg">
        Learn More
      </Button>
    </div>

    <div class="grid md:grid-cols-3 gap-8 mt-16">
      <div class="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div class="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
          <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Fast Performance</h3>
        <p class="text-gray-600">Built with Svelte for lightning-fast performance and smooth user experience.</p>
      </div>

      <div class="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
          <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Modern Design</h3>
        <p class="text-gray-600">Beautiful UI components styled with Tailwind CSS for a modern look and feel.</p>
      </div>

      <div class="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
          <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Secure & Scalable</h3>
        <p class="text-gray-600">Integrated with Firebase for authentication and data management.</p>
      </div>
    </div>

    <div class="mt-16 p-8 bg-gray-50 rounded-lg">
      <h2 class="text-2xl font-bold text-gray-900 mb-4">Project Structure</h2>
      <div class="text-left bg-white p-4 rounded border border-gray-200 font-mono text-sm">
        <pre class="text-gray-700">src/
├── lib/
│   ├── core/           # Firebase & Stripe config
│   ├── services/       # Business logic
│   └── shared/         # Reusable components
└── routes/             # SvelteKit pages</pre>
      </div>
    </div>
  </div>
</Layout> 