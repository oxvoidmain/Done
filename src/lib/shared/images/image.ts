// Image utility functions
export interface ImageConfig {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
}

export function optimizeImageUrl(url: string, width?: number, height?: number): string {
  // Add image optimization parameters if needed
  if (width || height) {
    const params = new URLSearchParams();
    if (width) params.append('w', width.toString());
    if (height) params.append('h', height.toString());
    return `${url}?${params.toString()}`;
  }
  return url;
}

export function getImageConfig(src: string, alt: string, config?: Partial<ImageConfig>): ImageConfig {
  return {
    src,
    alt,
    loading: 'lazy',
    ...config
  };
} 