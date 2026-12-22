export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/berita', '/masagi'],
        disallow: ['/admin/', '/portal/'],
      },
    ],
  };
}
