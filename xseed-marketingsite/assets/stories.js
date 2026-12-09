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
        const entries = examples ? (type === 'news' ? examples.news : examples.cards) : stories;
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
    const homeFeature = document.querySelector('#home-featured-story');
    const homeParentStory = featured.find(story => story.type === 'parent');
    const previewParentStory = examples?.featured;
    const homeStory = homeParentStory || previewParentStory;
    if (homeStory) {
        populateFeature(homeFeature, {
            ...homeStory,
            quote: homeStory.quote.replace(/^“|”$/g, ''),
        });
        if (!homeParentStory) {
            homeFeature.querySelector('[data-story-person]').append(' · Illustrative quote');
        }
    }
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
    if (newsItems.length) {
        newsList.replaceChildren(...newsItems.map(story => {
            const item = element('li');
            const href = linkFor(story);
            const row = href ? element('a', 'stories-news-link') : element('div', 'stories-news-link');
            if (href) row.href = href;
            const arrow = element('span', 'stories-news-arrow', '↗');
            arrow.setAttribute('aria-hidden', 'true');
            row.append(element('span', 'stories-news-title', story.title), timeFor(story), arrow);
            item.append(row);
            return item;
        }));
        newsSection.hidden = false;
    }

    const previewNote = document.querySelector('#stories-preview-note');
    if (examples && previewNote) previewNote.hidden = false;

    filters.addEventListener('click', event => {
        const button = event.target.closest('button[data-story-filter]');
        if (button) renderFilter(button.dataset.storyFilter);
    });
    renderFilter('all');
})();
