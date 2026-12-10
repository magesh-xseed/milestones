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
        {
            id: 'national-education-forum',
            type: 'news',
            title: 'XSEED at a national education forum',
            date: '2025-03-12',
            thumbnail: 'assets/stories-preview-education-forum.webp',
            thumbnailAlt: 'Illustration of an audience facing a presenter and an XSEED screen in an auditorium.',
            article: {
                category: 'Events',
                summary: 'How can high-quality learning build stronger foundations for every child?',
                paragraphs: [
                    'This sample article imagines a forum where educators, school leaders and policy experts come together to discuss the future of school learning in India.',
                    'The discussion explores what mastery-based learning looks like in the classroom and how it can help children build deeper understanding and confidence.',
                ],
                quote: {
                    text: '“When children understand deeply, they can think independently, solve new problems and keep learning for life.”',
                    credit: 'Illustrative pull quote',
                },
                takeaways: [
                    'Help children understand the concepts behind what they learn.',
                    'Use mastery-based programmes to support learners at different starting points.',
                    'Give teachers and school leaders the tools to encourage curiosity and independent thinking.',
                ],
                closing: 'The example closes with a question for educators: what would deeper understanding look like in your classroom?',
            },
        },
        {
            id: 'new-school-joins-xseed',
            type: 'news',
            title: 'A new school joins the XSEED network',
            date: '2025-02-28',
            thumbnail: 'assets/stories-preview-school.webp',
            article: {
                category: 'School network',
                summary: 'An example of how a school might introduce the XSEED Method to teachers and families.',
                paragraphs: [
                    'A school partnership starts by identifying what teachers and students need. The school team can then plan how to introduce learning materials, teacher support and assessments.',
                    'Regular check-ins give teachers a chance to share what is working and identify where they need more support.',
                ],
            },
        },
        {
            id: 'student-achievements',
            type: 'news',
            title: 'Celebrating our students’ achievements',
            date: '2025-02-10',
            thumbnail: 'assets/lesson-child-explains.webp?v=2',
            article: {
                category: 'Student achievements',
                summary: 'An example of recognising the work children do to build understanding.',
                paragraphs: [
                    'Progress can show up in the questions children ask, the care they take with an explanation, or how they try again after a first attempt.',
                    'Celebrating those moments gives children a chance to reflect on what they learned and share their work with their families.',
                ],
            },
        },
        {
            id: 'classroom-resources',
            type: 'news',
            title: 'New resources for a stronger classroom',
            date: '2025-01-24',
            thumbnail: 'assets/schools-classroom-parent-hero.webp',
            article: {
                category: 'Announcements',
                summary: 'An example of a resource announcement for teachers.',
                paragraphs: [
                    'A practical teaching resource gives a class something to try, talk about and apply. It also gives teachers a way to check what students understood.',
                    'This example shows how an announcement could introduce the resource and describe where it fits into a lesson.',
                ],
            },
        },
    ],
};
