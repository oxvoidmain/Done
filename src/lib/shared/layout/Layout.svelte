<script lang="ts">
  import Header from '../components/headers/Header.svelte';
  import Footer from '../components/footers/Footer.svelte';
  
  export let title: string = 'My App';
  export let showHeader: boolean = true;
  export let showFooter: boolean = true;
  export let showNav: boolean = true;
  export let showFooterLinks: boolean = true;
</script>

<div class="h-screen flex flex-col overflow-hidden">
  {#if showHeader}
    <Header {title} {showNav} />
  {/if}
  
  <main class="flex-1 py-8 px-4 md:px-8 max-w-7xl mx-auto w-full overflow-y-auto">
    <slot />
  </main>
  
  {#if showFooter}
    <Footer showLinks={showFooterLinks} />
  {/if}
</div> 