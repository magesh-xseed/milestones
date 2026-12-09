(async () => {
    const source = window.xseedStories;
    const filters = document.querySelector('#stories-filters');
    if (!source || !filters) return;

    const types = {
        parent: 'Parents',
        school: 'Schools',
        teacher: 'Teachers',
        milestone: 'Milestones',
        news: 'News',
    };
    const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
    const grid = document.querySelector('#stories-grid');
    const status = document.querySelector('#stories-status');
    // Example stories are shown locally and on the GitHub Pages review site, always with the "Design preview" note.
    const localPreview = ['localhost', '127.0.0.1', '[::1]', 'magesh-xseed.github.io'].includes(location.hostname) ||
        location.protocol === 'file:';
    const useLocalPreview = localPreview && source.stories.length === 0;
    if (useLocalPreview) {
        await new Promise(resolve => {
            const script = document.createElement('script');
            script.src = 'assets/stories-preview.js';
            script.onload = script.onerror = resolve;
            document.head.append(script);
        });
    }
    const examples = useLocalPreview ? window.xseedStoriesPreview : null;
    const previewNewsItems = examples?.news.slice(0, 3);
    const schoolsTestimonialPreview = document.querySelector('#schools-testimonial-preview');
    if (useLocalPreview && schoolsTestimonialPreview) schoolsTestimonialPreview.hidden = false;


    function safeURL(value) {
        if (typeof value !== 'string' || !value.trim()) return '';
        try {
            const url = new URL(value, document.baseURI);
            if (['http:', 'https:'].includes(url.protocol) ||
                (url.protocol === 'file:' && location.protocol === 'file:')) return url.href;
        } catch {
            // A malformed source URL is treated as missing.
        }
        return '';
    }

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text) node.textContent = text;
        return node;
    }

    function hasText(value) {
        return typeof value === 'string' && value.trim() !== '';
    }

    function linkFor(story) {
        return safeURL(Object.hasOwn(source.links, story.id) ? source.links[story.id] : '');
    }

    const stories = source.stories.filter(story => story && story.published === true &&
        hasText(story.id) && Object.hasOwn(types, story.type) && hasText(story.title) &&
        hasText(story.consentReference) && /^\d{4}-\d{2}-\d{2}$/.test(story.date) &&
        Number.isFinite(Date.parse(story.date))).sort((a, b) => b.date.localeCompare(a.date));
    const news = stories.filter(story => story.type === 'news' && linkFor(story));
    const hasQuote = story => hasText(story.quote) && hasText(story.person) && hasText(story.city);
    const hasPhoto = story => story.media?.kind === 'image' && safeURL(story.media.src);
    const attribution = story => [story.person, story.city, story.country].filter(hasText).join('  ·  ');

    function mediaFor(story) {
        const media = story.media;
        const src = safeURL(media?.src);
        if (!src) return null;

        if (media.kind === 'video') {
            const video = element('video');
            video.src = src;
            video.controls = true;
            video.preload = 'none';
            video.setAttribute('aria-label', media.alt || story.title);
            return video;
        }

        if (media.kind !== 'image') return null;
        const image = element('img');
        image.src = src;
        image.alt = media.alt || '';
        image.loading = 'lazy';
        image.decoding = 'async';
        return image;
    }

    function arrowLink(href, label, className) {
        const link = element('a', className, label);
        link.href = href;
        const arrow = element('span', '', ' →');
        arrow.setAttribute('aria-hidden', 'true');
        link.append(arrow);
        return link;
    }

    function timeFor(story) {
        const time = element('time', '', dateFormat.format(new Date(story.date)));
        time.dateTime = story.date;
        return time;
    }

    function cardFor(story) {
        const card = element('article', 'stories-card');
        const media = mediaFor(story);
        const href = linkFor(story);
        if (story.type === 'news' && !href && !examples) return null;
        if (['parent', 'school', 'teacher'].includes(story.type) && (!hasQuote(story) || !media)) return null;
        if (media) card.append(media);
        card.append(element('p', 'stories-category', types[story.type]));
        if (hasQuote(story)) {
            const quote = element('blockquote');
            quote.append(href ? arrowLink(href, story.quote) : document.createTextNode(story.quote));
            card.append(quote, element('p', 'stories-byline', attribution(story)));
        } else {
            const title = element('h3');
            title.append(href ? arrowLink(href, story.title) : document.createTextNode(story.title));
            card.append(title);
        }
        if (story.type === 'news' || story.type === 'milestone') card.append(timeFor(story));
        return card;
    }

    function renderFilter(type) {
        const entries = examples ? (type === 'news' ? previewNewsItems : examples.cards) : stories;
        const cards = entries.filter(story => type === 'all' || type === story.type).map(cardFor).filter(Boolean);
        for (const button of filters.querySelectorAll('button')) {
            button.setAttribute('aria-pressed', String(button.dataset.storyFilter === type));
        }
        grid.replaceChildren(...cards);
        grid.hidden = !cards.length;
        status.textContent = cards.length
            ? `${cards.length} ${cards.length === 1 ? 'story' : 'stories'}`
            : type === 'all' ? 'No published stories yet.' : 'No published stories in this category yet.';
        status.classList.toggle('stories-sr-only', cards.length > 0);
    }

    function populateFeature(section, story) {
        if (!story) return;
        const media = mediaFor(story);
        if (media) section.querySelector('[data-story-media]')?.replaceChildren(media);
        section.querySelector('[data-story-quote]').textContent = story.quote;
        section.querySelector('[data-story-person]').textContent = attribution(story);
        const link = section.querySelector('[data-story-link]');
        if (link && linkFor(story)) link.href = linkFor(story);
        section.hidden = false;
    }

    const featured = source.featuredIds.map(id => stories.find(story => story.id === id))
        .filter(story => story && hasQuote(story) && hasPhoto(story) && linkFor(story));
    populateFeature(document.querySelector('#stories-featured'), examples?.featured ||
        featured.find(story => story.type === 'parent') || featured[0]);
    populateFeature(document.querySelector('#schools-featured-story'),
        featured.find(story => story.type === 'school'));

    const homeParents = stories.filter(story => story.type === 'parent' && hasQuote(story) && hasPhoto(story)).slice(0, 3);
    if (homeParents.length) {
        document.querySelector('#home-parent-quotes').replaceChildren(...homeParents.map(story => {
            const figure = element('figure');
            const quote = element('blockquote');
            const mark = element('span', '', '“');
            mark.setAttribute('aria-hidden', 'true');
            quote.append(mark, document.createTextNode(story.quote));
            const caption = element('figcaption');
            caption.append(element('strong', '', story.person), [story.city, story.country].filter(hasText).join(', '));
            figure.append(mediaFor(story), quote, caption);
            return figure;
        }));
        document.querySelector('#home-parent-stories').hidden = false;
    }

    const hero = examples?.hero ||
        stories.find(story => story.id === source.heroId && story.type === 'parent' && hasPhoto(story));
    const heroFigure = document.querySelector('#stories-hero-image');
    if (hero) {
        heroFigure.append(mediaFor(hero));
        heroFigure.hidden = false;
    }

    const newsSection = document.querySelector('#stories-news');
    const newsList = newsSection.querySelector('ul');
    const newsItems = examples?.news || news;
    const articlePath = story => '#news/' + encodeURIComponent(story.id);
    const newsByPath = new Map(newsItems.map(story => [articlePath(story), story]));

    function newsMedia(story) {
        const previewThumbnail = examples && safeURL(story.thumbnail);
        if (!previewThumbnail) return mediaFor(story);
        const image = element('img');
        image.src = previewThumbnail;
        image.alt = story.thumbnailAlt || '';
        image.loading = 'lazy';
        image.decoding = 'async';
        return image;
    }

    const listItems = previewNewsItems || newsItems;
    if (listItems.length) {
        newsList.replaceChildren(...listItems.map(story => {
            const item = element('li');
            const row = element('a', 'stories-news-link');
            row.href = articlePath(story);
            const arrow = element('span', 'stories-news-arrow', '→');
            arrow.setAttribute('aria-hidden', 'true');
            if (hasPhoto(story) || (examples && story.thumbnail)) {
                const thumbnail = newsMedia(story);
                if (thumbnail) {
                    thumbnail.classList.add('stories-news-thumbnail');
                    thumbnail.alt = '';
                    row.append(thumbnail);
                }
            }
            const copy = element('div', 'stories-news-copy');
            copy.append(element('h3', 'stories-news-title', story.title), timeFor(story));
            row.append(copy, arrow);
            item.append(row);
            return item;
        }));
        newsSection.hidden = false;
        if (location.hash === '#latest-news') newsSection.scrollIntoView();
    }

    const articleView = document.querySelector('#v-news-article');
    const articleMeta = articleView.querySelector('.news-meta');
    const articleTitle = articleView.querySelector('h1');
    const articleSummary = articleView.querySelector('.news-summary');
    const articleMedia = articleView.querySelector('.news-hero-media');
    const articleBody = articleView.querySelector('.news-body');
    const relatedNews = articleView.querySelector('.news-related');
    const relatedGrid = articleView.querySelector('.news-related-grid');

    function articleMetadata(story) {
        const date = timeFor(story);
        const calendar = document.getElementById('news-calendar-icon').content.cloneNode(true);
        date.prepend(calendar);
        return [element('span', 'news-category', story.article?.category || 'News'), date];
    }

    function relatedNewsCard(story) {
        const card = element('article');
        if (hasPhoto(story) || (examples && story.thumbnail)) {
            const image = newsMedia(story);
            if (image) card.append(image);
        }
        const meta = element('p', 'news-related-meta');
        meta.append(...articleMetadata(story));
        const link = arrowLink(articlePath(story), 'Read more', 'news-related-link');
        link.setAttribute('aria-label', 'Read more: ' + story.title);
        card.append(meta, element('h3', '', story.title), link);
        return card;
    }

    function storyContent(story) {
        const content = story.article || {};
        const paragraphs = Array.isArray(content.paragraphs) ? content.paragraphs.filter(hasText) : [];
        const body = paragraphs.map(paragraph => element('p', '', paragraph));
        if (hasText(content.quote?.text)) {
            const figure = element('figure', 'news-pullquote');
            const mark = element('span', 'news-quote-mark', '“');
            mark.setAttribute('aria-hidden', 'true');
            figure.append(mark, element('blockquote', '', content.quote.text));
            if (hasText(content.quote.credit)) {
                figure.append(element('figcaption', '', content.quote.credit));
            }
            body.push(figure);
        }
        const takeaways = Array.isArray(content.takeaways) ? content.takeaways.filter(hasText) : [];
        if (takeaways.length) {
            const section = element('section', 'news-takeaways');
            const list = element('ul');
            list.append(...takeaways.map(takeaway => element('li', '', takeaway)));
            section.append(element('h2', '', 'Key takeaways'), list);
            body.push(section);
        }
        if (hasText(content.closing)) body.push(element('p', '', content.closing));
        const sourceURL = linkFor(story);
        if (sourceURL) body.push(arrowLink(sourceURL, 'Read the original article', 'news-source'));
        return body;
    }

    function renderNewsArticle() {
        if (!location.hash.startsWith('#news/')) return;
        const story = newsByPath.get(location.hash);
        articleView.querySelector('.news-preview-label').hidden = !story || !examples;
        articleMeta.replaceChildren(...(story ? articleMetadata(story) : []));
        articleTitle.textContent = story?.title || 'News article unavailable';
        articleSummary.textContent = story ? (story.article?.summary || '') : 'Return to Latest news to browse available articles.';
        articleSummary.hidden = !articleSummary.textContent;
        const media = story ? newsMedia(story) : null;
        if (media?.tagName === 'IMG') media.loading = 'eager';
        articleMedia.replaceChildren(...(media ? [media] : []));
        articleMedia.hidden = !media;
        const body = story ? storyContent(story) : [];
        articleBody.replaceChildren(...body);
        articleBody.hidden = !body.length;
        const related = story ? newsItems.filter(item => item !== story).slice(0, 3) : [];
        relatedGrid.replaceChildren(...related.map(relatedNewsCard));
        relatedNews.hidden = !related.length;
    }

    window.addEventListener('hashchange', renderNewsArticle);
    renderNewsArticle();

    const previewNote = document.querySelector('#stories-preview-note');
    if (examples && previewNote) previewNote.hidden = false;

    filters.addEventListener('click', event => {
        const button = event.target.closest('button[data-story-filter]');
        if (button) renderFilter(button.dataset.storyFilter);
    });
    renderFilter('all');
})();
