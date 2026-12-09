(() => {
    const form = document.getElementById('contact-form');
    const send = form.querySelector('button[type="submit"]');
    const formStatus = document.getElementById('contact-form-status');
    const whatsappStatus = document.getElementById('contact-whatsapp-status');
    const whatsapp = [...document.querySelectorAll('[data-whatsapp]')];
    let optionsLoaded = false;

    if (document.referrer) {
        const entry = new URL(document.referrer);
        form.elements.entry.value = entry.origin + entry.pathname;
    }

    async function loadOptions() {
        if (location.hash !== '#contact' || optionsLoaded) return;
        optionsLoaded = true;
        try {
            const response = await fetch('/api/contact/options');
            if (!response.ok) throw new Error();
            const options = await response.json();
            for (const button of whatsapp) {
                const number = options.whatsappNumbers?.[button.dataset.whatsapp];
                button.disabled = !number;
                if (number) {
                    const label = button.querySelector('.contact-whatsapp-number');
                    label.textContent = number;
                    label.hidden = false;
                    button.setAttribute('aria-label', button.getAttribute('aria-label') + ' ' + number);
                }
            }
            const responseTime = document.getElementById('contact-response-time');
            if (options.responseTime) {
                responseTime.textContent = ' ' + options.responseTime;
                responseTime.hidden = false;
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

    for (const button of whatsapp) {
        button.addEventListener('click', async () => {
            button.disabled = true;
            whatsappStatus.textContent = '';
            try {
                const result = await post('/api/contact/whatsapp', {
                    country: button.dataset.whatsapp,
                    source: form.elements.source.value,
                    entry: form.elements.entry.value,
                });
                location.assign(result.url);
            } catch (error) {
                whatsappStatus.textContent = error instanceof SyntaxError
                    ? 'Please use the form or email to reach us.' : error.message;
            } finally {
                button.disabled = false;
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
