(() => {
    const philosophy = document.querySelector('#v-philosophy');
    const dialog = philosophy.querySelector('#course-interest');
    const heading = dialog.querySelector('#course-interest-title');
    const form = dialog.querySelector('form');
    const role = form.elements.namedItem('role');
    const status = form.querySelector('[role="status"]');
    const submit = form.querySelector('[type="submit"]');
    const endpoint = form.dataset.trainingEndpoint.trim();
    let submitting = false;
    let pointerTrigger = null;

    function showStatus(message) {
        status.hidden = !message;
        status.textContent = message;
    }

    philosophy.querySelectorAll('[data-course-role]').forEach(card => {
        card.addEventListener('click', event => {
            pointerTrigger = event.detail > 0 ? card : null;
            role.value = card.dataset.courseRole;
            showStatus(endpoint ? '' : 'Online registration is currently unavailable.');
            submit.disabled = !endpoint || submitting;
            dialog.showModal();
            heading.focus({ preventScroll: true });
        });
    });

    dialog.querySelector('.course-interest-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
        if (document.activeElement === pointerTrigger) pointerTrigger.blur();
        pointerTrigger = null;
    });
    window.addEventListener('hashchange', () => {
        if (dialog.open && location.hash !== '#philosophy') dialog.close();
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (!endpoint || submitting) return;

        const registration = new FormData(form);
        const name = registration.get('name').trim();
        const country = registration.get('country').trim();
        if (!name || !country) {
            showStatus('Enter your name and country to continue.');
            form.elements.namedItem(name ? 'country' : 'name').focus();
            return;
        }

        submitting = true;
        submit.disabled = true;
        showStatus('Sending your registration…');

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    role: registration.get('role'),
                    email: registration.get('email').trim(),
                    country,
                    consent: registration.has('consent'),
                }),
            });

            if (!response.ok) throw new Error('Registration failed');

            form.reset();
            showStatus('Thank you. We received your registration of interest.');
        } catch {
            showStatus('We couldn’t send your registration. Please try again.');
        } finally {
            submitting = false;
            submit.disabled = false;
        }
    });
})();
