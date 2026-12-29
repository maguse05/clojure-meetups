(() => {
  'use strict';

  // Signs people up without leaving the page. Without JavaScript the form
  // still posts to Mailchimp as before.
  const form = document.querySelector('form.newsletter');
  if (!form || !form.getAttribute('action').includes('/subscribe/post?')) return;

  const card = form.closest('#newsletter');
  const success = card.querySelector('[data-status="subscribed"]');
  const error = card.querySelector('#newsletter-error');
  const button = form.querySelector('button');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    success.hidden = true;
    error.hidden = true;
    button.disabled = true;

    const callback = `mailchimp${Date.now()}`;
    const script = document.createElement('script');

    const finish = (ok, message) => {
      clearTimeout(timeout);
      window[callback] = () => {};
      script.remove();
      button.disabled = false;
      if (ok) {
        success.hidden = false;
        form.reset();
      } else {
        // Mailchimp's messages can contain HTML: keep only the text
        const text = new DOMParser().parseFromString(message || '', 'text/html').body.textContent;
        error.textContent = `We couldn't sign you up. ${text || 'Please try again later.'}`;
        error.hidden = false;
      }
    };

    const timeout = setTimeout(() => finish(false), 10000);
    window[callback] = (response) => finish(response.result === 'success', response.msg);
    script.onerror = () => finish(false);

    const url = form.getAttribute('action').replace('/subscribe/post?', '/subscribe/post-json?');
    script.src = `${url}&${new URLSearchParams(new FormData(form))}&c=${callback}`;
    document.body.appendChild(script);
  });
})();
