// Illustrative content transcribed from the design reference. The Stories
// renderer loads this file only in a local preview with an empty story source.
window.xseedStoriesPreview = {
    hero: { media: { kind: 'image', src: 'assets/stories-preview-hero.webp', alt: 'Illustration of a mother and daughter smiling together' } },
    featured: {
        quote: '“She has become more confident, curious and independent in her learning.”',
        person: 'Rohit M.', city: 'Bengaluru',
        media: { kind: 'image', src: 'assets/stories-preview-featured.webp', alt: 'Illustration of a father and daughter at a study table' },
    },
    cards: [
        {
            type: 'parent', title: 'Parent story', quote: '“He now looks forward to learning every day.”',
            person: 'Anita S.', city: 'Hyderabad',
            media: { kind: 'image', src: 'assets/stories-preview-parent.webp', alt: 'Illustration of a mother and son talking' },
        },
        {
            type: 'teacher', title: 'Teacher story', quote: '“The Method gives me a clear way to help every child progress.”',
            person: 'Meera K.', city: 'Chennai',
            media: { kind: 'image', src: 'assets/stories-preview-teacher.webp', alt: 'Illustration of a teacher helping two pupils' },
        },
        {
            type: 'school', title: 'School story', quote: '“Our students are more engaged, think more deeply and ask better questions.”',
            person: 'The Learning Grove', city: 'Pune',
            media: { kind: 'image', src: 'assets/stories-preview-school.webp', alt: 'Illustration of a fictional school entrance' },
        },
    ],
    news: [
        { type: 'news', title: 'XSEED at a national education forum', date: '2025-03-12' },
        { type: 'news', title: 'A new school joins the XSEED network', date: '2025-02-28' },
        { type: 'news', title: 'Celebrating our students’ achievements', date: '2025-02-10' },
    ],
};
