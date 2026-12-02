// Thumbnails live in a public, CDN-cached bucket. Names are random and only exposed for approved profiles.
export const thumbUrl = (p?: string | null) => (p ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/contestant-thumbs/${p}` : null);
