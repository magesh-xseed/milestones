// Only include records cleared for public use. consentReference is an opaque
// approval ID, never a signed form, private URL, or personal contact detail.
window.xseedStories = {
    // Each record has: id, type, title, quote, person, city, country, media,
    // consentReference, date (YYYY-MM-DD), published.
    // type: parent | school | teacher | milestone | news
    // media: null or { src, alt, kind: 'image' | 'video' }
    // News records can also include article: { category, summary, paragraphs,
    // quote: { text, credit }, takeaways, closing }. Add an approved original URL to links.
    stories: [],
    // Set to a published parent story ID with an approved parent-and-child photo.
    heroId: '',
    // Editorially approved candidates, in preferred order within each type.
    featuredIds: [],
    // Published story/article URLs keyed by record ID.
    links: {},
};
