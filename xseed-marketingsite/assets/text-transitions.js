(() => {
    if (!('IntersectionObserver' in window)) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const prepared = new WeakSet();
    const pending = 'text-reveal-pending';
    const entering = 'text-reveal-enter';
    const copyPending = 'text-copy-pending';
    const copyEntering = 'text-copy-enter';
    const copyBlocks = 'p, h3, h4, h5, h6, figcaption, blockquote, .trust > div';
    const interactive = 'a, button, form, dialog, details, input, label, select, textarea';
    const navigationType = performance.getEntriesByType('navigation')[0]?.type;
    let activeView;
    let observer;
    let copyObserver;

    function prepareHeading(heading) {
        if (prepared.has(heading)) return;

        const fragment = document.createDocumentFragment();
        let inner;
        let lineIndex = 0;
        for (const node of [...heading.childNodes]) {
            if (node.nodeName === 'BR') {
                // Keep a word boundary in the accessible heading name.
                fragment.append(' ');
                inner = undefined;
                continue;
            }

            if (!inner) {
                const mask = document.createElement('span');
                mask.className = 'text-reveal-mask';
                inner = document.createElement('span');
                inner.className = 'text-reveal-line';
                inner.style.setProperty('--text-line-delay', `${lineIndex * 140}ms`);
                mask.append(inner);
                fragment.append(mask);
                lineIndex += 1;
            }
            inner.append(node);
        }
        heading.replaceChildren(fragment);
        prepared.add(heading);
    }

    function observeCopy(root) {
        if (!root) return;

        const targets = new Set();
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            const parent = node.parentElement;
            if (!node.textContent.trim() || !parent) continue;
            if (parent.closest('.hero, [hidden], [aria-hidden="true"], svg, script, style, h1, h2')) continue;
            if (parent.closest(interactive)) continue;

            const target = parent.closest(copyBlocks) || parent;
            if (!target.querySelector(interactive)) targets.add(target);
        }

        // Animate each text block once, even when it contains inline text or links.
        for (const target of targets) {
            let ancestor = target.parentElement;
            while (ancestor && ancestor !== root && !targets.has(ancestor)) {
                ancestor = ancestor.parentElement;
            }
            if (targets.has(ancestor)) continue;
            if (target.getBoundingClientRect().bottom < 0) continue;

            target.classList.add(copyPending);
            copyObserver.observe(target);
        }
    }

    function createObserver(waitingClass, enteringClass, options, heroCompanion) {
        return new IntersectionObserver((entries, currentObserver) => {
            if (currentObserver !== observer && currentObserver !== copyObserver) return;

            for (const { target, isIntersecting, boundingClientRect } of entries) {
                if (!isIntersecting && boundingClientRect.bottom >= 0) continue;

                const revealTargets = heroCompanion && target.classList.contains('hero')
                    ? [target, heroCompanion] : [target];
                for (const revealTarget of revealTargets) {
                    revealTarget.classList.remove(waitingClass);
                    if (isIntersecting) revealTarget.classList.add(enteringClass);
                }
                currentObserver.unobserve(target);
            }
        }, options);
    }

    function stopObservers() {
        observer?.disconnect();
        copyObserver?.disconnect();
        observer = undefined;
        copyObserver = undefined;
        document.querySelectorAll(`.${pending}, .${entering}, .${copyPending}, .${copyEntering}`).forEach(element => {
            element.classList.remove(pending, entering, copyPending, copyEntering);
        });
    }

    function refreshView() {
        const view = document.querySelector('.v.on');
        if (view === activeView) return;

        stopObservers();
        activeView = view;
        if (!view || view.hasAttribute('data-static-text') || motion.matches) return;

        const hero = view.querySelector('.hero');
        const heroCompanion = hero?.getBoundingClientRect().bottom > 0
            ? view.querySelector('[data-reveal-with-hero]') : null;
        observer = createObserver(pending, entering, {
            rootMargin: `0px 0px -${Math.round(innerHeight * .22)}px 0px`
        }, heroCompanion);
        copyObserver = createObserver(copyPending, copyEntering);

        for (const heading of view.querySelectorAll('h1, h2')) {
            if (heading.closest('[hidden], dialog, form, details')) continue;
            if (!heading.getClientRects().length || heading.getBoundingClientRect().bottom < 0) continue;

            prepareHeading(heading);
            const target = heading.closest('.hero') || heading;
            target.classList.add(pending);
            if (heading !== heroCompanion) observer.observe(target);
        }

        observeCopy(view);
        observeCopy(document.querySelector('body > footer'));
    }

    addEventListener('hashchange', refreshView);
    motion.addEventListener('change', () => {
        if (motion.matches) stopObservers();
    });
    if (navigationType === 'reload' || navigationType === 'back_forward') {
        // Keep restored headings visible and stationary on the first paint.
        activeView = document.querySelector('.v.on');
    } else {
        refreshView();
    }
})();
