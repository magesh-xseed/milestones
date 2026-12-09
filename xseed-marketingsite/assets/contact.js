(() => {
    const form = document.getElementById('contact-form');
    const send = form.querySelector('button[type="submit"]');
    const formStatus = document.getElementById('contact-form-status');
    const whatsappStatus = document.getElementById('contact-whatsapp-status');
    const whatsapp = [...document.querySelectorAll('[data-whatsapp]')];
    const trackedWhatsApp = new Set();
    const replyTimes = document.querySelectorAll('[data-contact-reply-time]');
    const headerCountry = document.querySelector('.country-switcher select');
    const country = form.elements.country;
    let countryEdited = false;
    let optionsLoaded = false;

    function preselectCountry() {
        if (!countryEdited && headerCountry) {
            country.value = headerCountry.value;
        }
    }

    headerCountry?.addEventListener('change', preselectCountry);
    country.addEventListener('change', () => { countryEdited = true; });
    preselectCountry();

    if (document.referrer) {
        const entry = new URL(document.referrer);
        form.elements.entry.value = entry.origin + entry.pathname;
    }

    async function loadOptions() {
        if (!['#contact', '#contact-confirmation'].includes(location.hash) || optionsLoaded) return;
        optionsLoaded = true;
        try {
            const response = await fetch('/api/contact/options');
            if (!response.ok) throw new Error();
            const options = await response.json();
            for (const link of whatsapp) {
                const number = options.whatsappNumbers?.[link.dataset.whatsapp];
                const digits = typeof number === 'string' ? number.replace(/[^\d]/g, '') : '';
                if (!/^\d{8,15}$/.test(digits)) continue;
                link.querySelector('.contact-whatsapp-number').textContent = number;
                link.href = 'https://wa.me/' + digits;
                trackedWhatsApp.add(link);
            }
            if (typeof options.responseTime === 'string' && options.responseTime.trim()) {
                replyTimes.forEach(line => { line.textContent = options.responseTime.trim(); });
            }
        } catch {
            optionsLoaded = false;
        }
    }

    async function post(path, fields) {
        const response = await fetch(path, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new URLSearchParams(fields),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        return result;
    }

    for (const link of whatsapp) {
        link.addEventListener('click', async event => {
            if (!trackedWhatsApp.has(link) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (link.getAttribute('aria-busy') === 'true') return;
            link.setAttribute('aria-busy', 'true');
            whatsappStatus.textContent = '';
            try {
                const result = await post('/api/contact/whatsapp', {
                    country: link.dataset.whatsapp,
                    source: form.elements.source.value,
                    entry: form.elements.entry.value,
                });
                location.assign(result.url);
            } catch (error) {
                whatsappStatus.textContent = error instanceof SyntaxError || error instanceof TypeError
                    ? 'We couldn’t open WhatsApp. Please try again or use the form.' : error.message;
            } finally {
                link.removeAttribute('aria-busy');
            }
        });
    }

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (send.disabled) return;
        if (!form.elements.submission_id.value && globalThis.crypto?.randomUUID) {
            form.elements.submission_id.value = crypto.randomUUID();
        }
        send.disabled = true;
        formStatus.textContent = '';
        try {
            await post(form.action, new FormData(form));
            form.reset();
            countryEdited = false;
            preselectCountry();
            form.elements.submission_id.value = '';
            location.hash = 'contact-confirmation';
            requestAnimationFrame(() => document.getElementById('contact-confirmation-title').focus());
        } catch (error) {
            formStatus.textContent = error instanceof SyntaxError || error instanceof TypeError
                ? 'We couldn’t send your message. Please try again or email us.' : error.message;
        } finally {
            send.disabled = false;
        }
    });

    window.addEventListener('hashchange', loadOptions);
    loadOptions();
})();
